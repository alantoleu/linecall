// Capture worker: camera frames → H.264 encoder → ring buffer → MP4 on Save.
// Runs off the main thread so the screen stays smooth.
import { RingBuffer } from '../buffer/ringBuffer'
import { muxToMp4, type StoredChunk } from '../clips/mux'
import { dropPercent, FrameStats } from './frameStats'
import type { CaptureStats, FromWorker, Rotation, ToWorker } from './protocol'

interface TrackProcessorCtor {
  new (init: { track: MediaStreamTrack; maxBufferSize?: number }): { readable: ReadableStream<VideoFrame> }
}

const ctx = self as unknown as {
  postMessage(msg: FromWorker, transfer?: Transferable[]): void
  onmessage: ((e: MessageEvent<ToWorker>) => void) | null
}
const TrackProcessor = (globalThis as unknown as { MediaStreamTrackProcessor?: TrackProcessorCtor })
  .MediaStreamTrackProcessor

/** Max frames waiting in the encoder before we skip new frames. */
const MAX_QUEUE = 4
/** H.264 profiles to try, best first. Level 4.2 covers 1080p at 60 fps. */
const CODECS = ['avc1.64002a', 'avc1.4d002a', 'avc1.42002a', 'avc1.640028', 'avc1.42e01f']

let fps = 60
let buffer = new RingBuffer<StoredChunk>(24_000_000)
let stats = new FrameStats(60)
let encoder: VideoEncoder | null = null
let decoderConfig: VideoDecoderConfig | null = null
let codec = ''
let bitrate = 0
let width = 0
let height = 0
let lastKeyUs = -Infinity
let framesEncoded = 0
let framesSkipped = 0
let maxQueue = 0
let running = false
let configuring: Promise<void> | null = null
let reader: ReadableStreamDefaultReader<VideoFrame> | null = null
let statsTimer: ReturnType<typeof setInterval> | undefined
let lastFrameDurationUs = 16_667
/** Rotation the browser reports on frames (newer WebCodecs), or null if it doesn't. */
let frameRotation: Rotation | null = null

function post(msg: FromWorker, transfer?: Transferable[]) {
  ctx.postMessage(msg, transfer)
}

function fail(err: unknown) {
  post({ type: 'error', message: err instanceof Error ? err.message : String(err) })
}

async function configure(w: number, h: number): Promise<void> {
  bitrate = Math.min(12_000_000, Math.round(w * h * fps * 0.15))
  for (const c of CODECS) {
    const config: VideoEncoderConfig = {
      codec: c,
      width: w,
      height: h,
      bitrate,
      framerate: fps,
      latencyMode: 'realtime',
      avc: { format: 'avc' }, // MP4-style data, with the decoder description
    }
    const support = await VideoEncoder.isConfigSupported(config).catch(() => null)
    if (!support?.supported) continue
    encoder?.close()
    encoder = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta?.decoderConfig) decoderConfig = meta.decoderConfig
        const data = new Uint8Array(chunk.byteLength)
        chunk.copyTo(data)
        buffer.push({
          type: chunk.type,
          timestamp: chunk.timestamp,
          duration: chunk.duration ?? lastFrameDurationUs,
          byteLength: chunk.byteLength,
          data,
        })
        framesEncoded++
      },
      error: (e) => fail(e),
    })
    encoder.configure(config)
    codec = c
    width = w
    height = h
    lastKeyUs = -Infinity
    buffer.clear() // never mix two sizes in one clip
    decoderConfig = null
    return
  }
  throw new Error(`No H.264 encoder for ${w}×${h} at ${fps} fps on this phone`)
}

async function onFrame(frame: VideoFrame) {
  try {
    if (!running) return
    stats.add(frame.timestamp)
    if (frame.duration) lastFrameDurationUs = frame.duration
    const r = (frame as unknown as { rotation?: unknown }).rotation
    if (r === 0 || r === 90 || r === 180 || r === 270) frameRotation = r
    const w = frame.displayWidth
    const h = frame.displayHeight
    if (configuring) {
      framesSkipped++
      return
    }
    if (!encoder || w !== width || h !== height) {
      configuring = configure(w, h)
      try {
        await configuring
      } finally {
        configuring = null
      }
    }
    const enc = encoder!
    maxQueue = Math.max(maxQueue, enc.encodeQueueSize)
    if (enc.encodeQueueSize > MAX_QUEUE) {
      framesSkipped++
      return
    }
    // A keyframe every second, so a clip can start at any second.
    const keyFrame = frame.timestamp - lastKeyUs >= 1_000_000
    if (keyFrame) lastKeyUs = frame.timestamp
    enc.encode(frame, { keyFrame })
  } catch (e) {
    fail(e)
  } finally {
    frame.close()
  }
}

async function readLoop(readable: ReadableStream<VideoFrame>) {
  reader = readable.getReader()
  try {
    while (running) {
      const { value, done } = await reader.read()
      if (done) break
      // Don't await: if encoding stalls we want to keep reading (and count skips), not let frames pile up.
      void onFrame(value)
    }
  } catch (e) {
    if (running) fail(e)
  }
}

function currentStats(): CaptureStats {
  return {
    fps: stats.fps,
    averageFps: stats.averageFps,
    minFps: stats.minFps,
    framesIn: stats.frames,
    framesEncoded,
    framesMissing: stats.missing,
    framesSkipped,
    dropPercent: dropPercent(stats.frames - framesSkipped, stats.missing + framesSkipped),
    encodeQueue: encoder?.encodeQueueSize ?? 0,
    maxEncodeQueue: maxQueue,
    bufferSeconds: buffer.durationUs / 1e6,
    bufferBytes: buffer.byteLength,
    elapsedSeconds: stats.elapsedUs / 1e6,
    width,
    height,
    codec,
    bitrate,
  }
}

/** In Safari the camera track itself is moved here, so only the worker can stop it. */
let inputTrack: MediaStreamTrack | null = null

async function stop() {
  running = false
  inputTrack?.stop()
  inputTrack = null
  clearInterval(statsTimer)
  try {
    await reader?.cancel()
  } catch {
    /* already closed */
  }
  reader = null
  try {
    await encoder?.flush()
  } catch {
    /* closed */
  }
  encoder?.close()
  encoder = null
}

async function save(seconds: number, rotationHint: Rotation) {
  try {
    await encoder?.flush() // include the newest frames
    const chunks = buffer.lastWindow(seconds * 1e6)
    if (!chunks.length || !decoderConfig) throw new Error('Nothing recorded yet')
    const t0 = performance.now()
    const rotation = frameRotation || rotationHint
    const mp4 = await muxToMp4(chunks, decoderConfig, fps, rotation)
    const last = chunks.at(-1)!
    const frameTimes = Float64Array.from(chunks, (c) => (c.timestamp - chunks[0].timestamp) / 1e6).sort()
    post(
      {
        type: 'saved',
        mp4,
        durationSeconds: (last.timestamp + last.duration - chunks[0].timestamp) / 1e6,
        frames: chunks.length,
        width,
        height,
        muxMs: performance.now() - t0,
        rotation,
        frameTimes,
      },
      [mp4, frameTimes.buffer],
    )
  } catch (e) {
    fail(e)
  }
}

ctx.onmessage = (e) => {
  const msg = e.data
  switch (msg.type) {
    case 'hello':
      post({ type: 'caps', trackProcessor: !!TrackProcessor, videoEncoder: typeof VideoEncoder !== 'undefined' })
      break
    case 'start': {
      fps = msg.fps
      buffer = new RingBuffer<StoredChunk>(msg.keepSeconds * 1e6)
      stats = new FrameStats(fps)
      framesEncoded = 0
      framesSkipped = 0
      maxQueue = 0
      width = 0
      height = 0
      encoder = null
      frameRotation = null
      running = true
      clearInterval(statsTimer)
      statsTimer = setInterval(() => post({ type: 'stats', stats: currentStats() }), 500)
      const input = msg.input
      if (input.kind === 'track') {
        if (!TrackProcessor) return fail('MediaStreamTrackProcessor is missing in the worker')
        inputTrack = input.track
        void readLoop(new TrackProcessor({ track: input.track, maxBufferSize: 2 }).readable)
      } else if (input.kind === 'stream') {
        void readLoop(input.readable)
      }
      break
    }
    case 'frame':
      void onFrame(msg.frame)
      break
    case 'save':
      void save(msg.seconds, msg.rotationHint)
      break
    case 'stop':
      void stop()
      break
    case 'discard':
      buffer.clear()
      decoderConfig = null
      break
  }
}
