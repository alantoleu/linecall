// Opens the back camera (video only, never the microphone) and starts the capture worker.
import type { CaptureStats, FrameInput, FromWorker, Rotation, ToWorker } from './protocol'

export interface Resolution {
  label: string
  width: number
  height: number
}

export const TARGET_FPS = 60

export interface CameraInfo {
  requested: string
  /** What the camera says it delivers (track.getSettings) */
  actualWidth: number
  actualHeight: number
  actualFps: number
  /** How frames get into the worker */
  frameSource: 'track processor (worker)' | 'track processor (main)' | 'video frame callback'
}

export interface SavedClip {
  url: string
  bytes: number
  durationSeconds: number
  frames: number
  width: number
  height: number
  muxMs: number
  /** The MP4 file itself, for keeping and sharing. */
  video: Blob
  rotation: Rotation
  /** Start time of every frame, in seconds from 0. Used for exact frame stepping. */
  frameTimes: Float64Array
}

export interface CaptureCallbacks {
  onStats: (s: CaptureStats) => void
  onSaved: (clip: SavedClip) => void
  onError: (message: string) => void
}

interface TrackProcessorCtor {
  new (init: { track: MediaStreamTrack; maxBufferSize?: number }): { readable: ReadableStream<VideoFrame> }
}

export class Capture {
  private worker: Worker
  private stream: MediaStream | null = null
  private workerTrack: MediaStreamTrack | null = null
  private frameCallbackId = 0
  private video: HTMLVideoElement | null = null
  /** The clip's turn, worked out when recording paused: a Save after the camera is off can't read it from the preview. */
  private pausedRotation: Rotation | null = null
  private caps: Promise<{ trackProcessor: boolean; videoEncoder: boolean }>

  constructor(private readonly cb: CaptureCallbacks) {
    this.worker = new Worker(new URL('./capture.worker.ts', import.meta.url), { type: 'module' })
    let resolveCaps!: (c: { trackProcessor: boolean; videoEncoder: boolean }) => void
    this.caps = new Promise((r) => (resolveCaps = r))
    this.worker.onmessage = (e: MessageEvent<FromWorker>) => {
      const msg = e.data
      if (msg.type === 'caps') resolveCaps(msg)
      else if (msg.type === 'stats') cb.onStats(msg.stats)
      else if (msg.type === 'error') cb.onError(msg.message)
      else if (msg.type === 'saved') {
        const blob = new Blob([msg.mp4], { type: 'video/mp4' })
        cb.onSaved({
          url: URL.createObjectURL(blob),
          video: blob,
          bytes: blob.size,
          durationSeconds: msg.durationSeconds,
          frames: msg.frames,
          width: msg.width,
          height: msg.height,
          muxMs: msg.muxMs,
          frameTimes: msg.frameTimes,
          rotation: msg.rotation,
        })
      }
    }
    this.worker.onerror = (e) => cb.onError(e.message || 'Capture worker failed to load')
    this.send({ type: 'hello' })
  }

  private send(msg: ToWorker, transfer: Transferable[] = []) {
    this.worker.postMessage(msg, transfer)
  }

  /** Opens the camera and shows it in `video`. Nothing is recorded yet (like the Camera app before you tap record). */
  async openCamera(video: HTMLVideoElement, res: Resolution): Promise<Omit<CameraInfo, 'frameSource'>> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera needs HTTPS (no getUserMedia here)')
    if (typeof VideoEncoder === 'undefined') throw new Error('This browser has no WebCodecs VideoEncoder')

    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'environment',
        width: { ideal: res.width },
        height: { ideal: res.height },
        frameRate: { ideal: TARGET_FPS },
      },
      audio: false,
    })
    const track = this.stream.getVideoTracks()[0]
    const settings = track.getSettings()
    video.srcObject = this.stream
    video.muted = true
    video.playsInline = true
    await video.play()
    this.video = video
    return {
      requested: `${res.width}×${res.height} @ ${TARGET_FPS} fps`,
      actualWidth: settings.width ?? 0,
      actualHeight: settings.height ?? 0,
      actualFps: settings.frameRate ?? 0,
    }
  }

  get cameraOpen(): boolean {
    return !!this.stream
  }


  /** Starts keeping the last `keepSeconds` of the open camera. */
  async startRecording(keepSeconds: number): Promise<CameraInfo['frameSource']> {
    this.pausedRotation = null
    const track = this.stream?.getVideoTracks()[0]
    const video = this.video
    if (!track || !video) throw new Error('The camera is not on')
    const fps = Math.round(track.getSettings().frameRate ?? TARGET_FPS)
    const caps = await this.caps
    const MainProcessor = (globalThis as unknown as { MediaStreamTrackProcessor?: TrackProcessorCtor })
      .MediaStreamTrackProcessor

    let frameSource: CameraInfo['frameSource']
    let input: FrameInput
    const transfer: Transferable[] = []
    // A copy of the track goes to the encoder, so the preview keeps its own.
    const encodeTrack = track.clone()
    this.workerTrack = encodeTrack

    if (MainProcessor) {
      // Chrome: read frames here, move the stream to the worker.
      const readable = new MainProcessor({ track: encodeTrack, maxBufferSize: 2 }).readable
      input = { kind: 'stream', readable }
      transfer.push(readable as unknown as Transferable)
      frameSource = 'track processor (main)'
    } else if (caps.trackProcessor) {
      // Safari: move the track itself into the worker.
      input = { kind: 'track', track: encodeTrack }
      transfer.push(encodeTrack as unknown as Transferable)
      frameSource = 'track processor (worker)'
    } else {
      encodeTrack.stop()
      this.workerTrack = null
      input = { kind: 'frames' }
      frameSource = 'video frame callback'
    }
    this.send({ type: 'start', input, fps, keepSeconds }, transfer)
    if (input.kind === 'frames') this.pumpFrames(video)
    return frameSource
  }

  /** Fallback: copy each shown video frame and send it to the worker. */
  private pumpFrames(video: HTMLVideoElement) {
    const step = (_now: number, meta: VideoFrameCallbackMetadata) => {
      try {
        const frame = new VideoFrame(video, { timestamp: Math.round(meta.mediaTime * 1e6) })
        this.send({ type: 'frame', frame }, [frame])
      } catch (e) {
        this.cb.onError(e instanceof Error ? e.message : String(e))
      }
      this.frameCallbackId = video.requestVideoFrameCallback(step)
    }
    this.frameCallbackId = video.requestVideoFrameCallback(step)
  }

  /**
   * @param encodedWidth @param encodedHeight size of the frames the encoder gets
   */
  save(seconds: number, encodedWidth: number, encodedHeight: number) {
    const live = this.video?.videoWidth ? rotationHint(this.video, encodedWidth, encodedHeight) : null
    this.send({ type: 'save', seconds, rotationHint: live ?? this.pausedRotation ?? 0 })
  }

  /** True when the preview can be swapped for a new <video> (not in the fallback that reads frames from it). */
  get canSwapPreview(): boolean {
    return !!this.stream && !this.frameCallbackId
  }

  /**
   * Shows the camera in a new <video> element. Recording is not touched.
   * iPhone Safari can draw the old preview too small after a replay played (Alan's screenshots, Dec 12),
   * so the screen makes a fresh element and hands it over here.
   */
  attachPreview(video: HTMLVideoElement) {
    if (!this.canSwapPreview) return
    video.muted = true
    video.playsInline = true
    video.srcObject = this.stream
    void video.play().catch(() => {})
    this.video = video
  }

  /**
   * Stops recording. The camera preview stays on, and the worker keeps what it recorded, so Save still works.
   * Pass the encoded frame size so a later Save can turn the clip upright even with the camera off.
   */
  stopRecording(encodedWidth = 0, encodedHeight = 0) {
    if (encodedWidth && this.video?.videoWidth) this.pausedRotation = rotationHint(this.video, encodedWidth, encodedHeight)
    this.send({ type: 'stop' })
    if (this.video && this.frameCallbackId) this.video.cancelVideoFrameCallback(this.frameCallbackId)
    this.frameCallbackId = 0
    this.workerTrack?.stop() // no-op in Safari, where the worker owns it now and stops it there
    this.workerTrack = null
  }

  /** Throws away the kept video. Only while paused: a running recording would just refill it. */
  discard() {
    this.send({ type: 'discard' })
    this.pausedRotation = null
  }

  /** Stops recording and turns the camera off. */
  stop() {
    this.stopRecording()
    this.stream?.getTracks().forEach((t) => t.stop())
    this.stream = null
    if (this.video) this.video.srcObject = null
  }

  dispose() {
    this.stop()
    this.worker.terminate()
  }
}

/**
 * iPhone gives landscape frames even when the phone is upright, and turns them only in the preview.
 * If the preview is portrait but the frames are landscape, the clip needs a 90° turn (like iPhone's own portrait videos).
 * Needs phone test for other orientations.
 */
export function rotationHint(video: HTMLVideoElement | null, frameW: number, frameH: number): Rotation {
  if (!video || !video.videoWidth || !frameW) return 0
  const previewPortrait = video.videoHeight > video.videoWidth
  const framesPortrait = frameH > frameW
  return previewPortrait !== framesPortrait ? 90 : 0
}
