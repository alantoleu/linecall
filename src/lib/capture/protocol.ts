// Messages between the screen (main thread) and the capture worker.

export type Rotation = 0 | 90 | 180 | 270

/** How frames reach the worker. */
export type FrameInput =
  /** Safari: the camera track is moved into the worker, which reads it there. */
  | { kind: 'track'; track: MediaStreamTrack }
  /** Chrome: frames are read on the main thread and the stream is moved into the worker. */
  | { kind: 'stream'; readable: ReadableStream<VideoFrame> }
  /** Fallback: the main thread copies each frame from the <video> and posts it. */
  | { kind: 'frames' }

export type ToWorker =
  | { type: 'hello' }
  | { type: 'start'; input: FrameInput; fps: number; keepSeconds: number }
  | { type: 'frame'; frame: VideoFrame }
  /** rotationHint: clockwise degrees the screen thinks the clip needs (used if frames don't say). */
  | { type: 'save'; seconds: number; rotationHint: Rotation }
  | { type: 'stop' }
  /** Throws away what was kept (after a pause). */
  | { type: 'discard' }

export interface CaptureStats {
  /** Frames received in the last second */
  fps: number
  averageFps: number
  /** Lowest 1-second frame count after warm-up, -1 if not measured yet */
  minFps: number
  framesIn: number
  framesEncoded: number
  /** Frames the camera never sent (estimated from timestamp gaps) */
  framesMissing: number
  /** Frames we threw away because the encoder was too slow */
  framesSkipped: number
  /** Percent of frames lost (missing + skipped) */
  dropPercent: number
  encodeQueue: number
  maxEncodeQueue: number
  bufferSeconds: number
  bufferBytes: number
  elapsedSeconds: number
  width: number
  height: number
  codec: string
  bitrate: number
}

export type FromWorker =
  | { type: 'caps'; trackProcessor: boolean; videoEncoder: boolean }
  | { type: 'stats'; stats: CaptureStats }
  | {
      type: 'saved'
      mp4: ArrayBuffer
      durationSeconds: number
      frames: number
      width: number
      height: number
      /** Time to build the MP4, in milliseconds */
      muxMs: number
      /** Clockwise rotation written into the MP4 */
      rotation: Rotation
      /** Start time of every frame in the clip, in seconds from 0, in display order */
      frameTimes: Float64Array
    }
  | { type: 'error'; message: string }
