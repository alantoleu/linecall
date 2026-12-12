// Measures the real frame rate and missing frames from camera frame timestamps.
// Pure logic, unit-tested.

const S = 1_000_000

export class FrameStats {
  /** Timestamps (µs) of frames in the last second */
  private recent: number[] = []
  private first = -1
  private last = -1
  private lastWholeSecond = -1
  private framesThisSecond = 0

  frames = 0
  /** Frames the camera should have sent but didn't (estimated from gaps). */
  missing = 0
  /** Lowest full-second frame count seen after warm-up. -1 = not measured yet. */
  minFps = -1

  /**
   * @param targetFps the frame rate the camera says it delivers
   * @param warmupUs ignore the first part of the recording for minFps (camera settling)
   */
  constructor(
    private readonly targetFps: number,
    private readonly warmupUs = 3 * S,
  ) {}

  add(timestampUs: number): void {
    this.frames++
    if (this.first < 0) this.first = timestampUs
    if (this.last >= 0 && this.targetFps > 0) {
      const gap = timestampUs - this.last
      const expected = S / this.targetFps
      // A gap of ~2 frame times means 1 frame is missing, and so on.
      const lost = Math.round(gap / expected) - 1
      if (lost > 0) this.missing += lost
    }
    this.last = timestampUs

    this.recent.push(timestampUs)
    while (this.recent.length && this.recent[0] <= timestampUs - S) this.recent.shift()

    // Count frames per whole second of recording, for the lowest-fps reading.
    const second = Math.floor((timestampUs - this.first) / S)
    if (second !== this.lastWholeSecond) {
      if (this.lastWholeSecond >= 0 && this.lastWholeSecond * S >= this.warmupUs) {
        this.minFps = this.minFps < 0 ? this.framesThisSecond : Math.min(this.minFps, this.framesThisSecond)
      }
      this.lastWholeSecond = second
      this.framesThisSecond = 0
    }
    this.framesThisSecond++
  }

  /** Frames received in the last second. */
  get fps(): number {
    return this.recent.length
  }

  /** Average fps over the whole recording. */
  get averageFps(): number {
    const span = this.last - this.first
    return span > 0 ? ((this.frames - 1) * S) / span : 0
  }

  get elapsedUs(): number {
    return this.first < 0 ? 0 : this.last - this.first
  }
}

/** Percent of frames lost, from frames that should exist (kept + lost). */
export function dropPercent(kept: number, lost: number): number {
  const total = kept + lost
  return total > 0 ? (lost / total) * 100 : 0
}
