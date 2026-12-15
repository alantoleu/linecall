// Health monitor: notices when the phone can't keep up (heat, Low Power Mode, a slow encoder).
// iPhone Safari has no battery or temperature API, so the frame rate is the only honest signal.
// Pure logic, unit-tested.

export interface HealthSample {
  /** Seconds since recording started */
  t: number
  /** Frames received in the last second */
  fps: number
  /** Frames thrown away so far because the encoder was too slow */
  skippedTotal: number
}

/** How long frames must stay low before we say so, in seconds. Short dips (a cloud, a focus change) don't count. */
export const STRUGGLE_WINDOW = 10
/** Below this share of the target frame rate counts as low. */
export const LOW_SHARE = 0.85
/** Ignore the first seconds: the camera and encoder settle. */
export const WARMUP = 3

export class HealthMonitor {
  private samples: HealthSample[] = []
  /** Set once, the first time recording struggles; stays set until reset. */
  struggling = false
  /** Average frames per second over the last window, for the tip. */
  recentFps = 0

  constructor(private readonly targetFps: number) {}

  add(s: HealthSample): void {
    if (s.t < WARMUP || this.targetFps <= 0) return
    this.samples.push(s)
    while (this.samples.length && this.samples[0].t < s.t - STRUGGLE_WINDOW) this.samples.shift()
    const first = this.samples[0]
    const span = s.t - first.t
    this.recentFps = this.samples.reduce((a, b) => a + b.fps, 0) / this.samples.length
    if (span < STRUGGLE_WINDOW * 0.9) return // not a full window yet
    const lowShare = this.samples.filter((x) => x.fps < this.targetFps * LOW_SHARE).length / this.samples.length
    const skippedPerSecond = (s.skippedTotal - first.skippedTotal) / Math.max(1, span)
    if (lowShare >= 0.8 || skippedPerSecond > this.targetFps * (1 - LOW_SHARE)) this.struggling = true
  }

  reset(): void {
    this.samples = []
    this.struggling = false
    this.recentFps = 0
  }
}
