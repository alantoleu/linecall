// Keeps the newest N seconds of encoded video, as 1-second "groups" that each start with a keyframe.
// Pure logic with no browser APIs, so it can be unit-tested.

export interface BufferedChunk {
  type: 'key' | 'delta'
  /** Microseconds */
  timestamp: number
  /** Microseconds */
  duration: number
  byteLength: number
}

export class RingBuffer<T extends BufferedChunk> {
  private groups: T[][] = []
  private bytes = 0
  private count = 0

  /** @param keepUs how much video to keep, in microseconds (e.g. 24 s = 24_000_000) */
  constructor(private readonly keepUs: number) {}

  /** Adds a chunk. Returns false if it was ignored (a delta chunk before the first keyframe). */
  push(chunk: T): boolean {
    if (chunk.type === 'key') {
      this.groups.push([chunk])
    } else {
      const last = this.groups.at(-1)
      if (!last) return false // can't decode a delta without a keyframe first
      last.push(chunk)
    }
    this.bytes += chunk.byteLength
    this.count++
    this.trim()
    return true
  }

  /** Drops whole groups that are older than keepUs, but keeps at least the full keep span. */
  private trim(): void {
    const cutoff = this.endUs - this.keepUs
    // Drop group 0 only if group 1 already starts at or before the cutoff.
    while (this.groups.length > 1 && this.groups[1][0].timestamp <= cutoff) {
      const dropped = this.groups.shift()!
      for (const c of dropped) this.bytes -= c.byteLength
      this.count -= dropped.length
    }
  }

  /** End time of the newest chunk, in microseconds (0 when empty). */
  get endUs(): number {
    const last = this.groups.at(-1)?.at(-1)
    return last ? last.timestamp + last.duration : 0
  }

  get startUs(): number {
    return this.groups[0]?.[0]?.timestamp ?? 0
  }

  /** Seconds of video held right now. */
  get durationUs(): number {
    return this.groups.length ? this.endUs - this.startUs : 0
  }

  get byteLength(): number {
    return this.bytes
  }

  get chunkCount(): number {
    return this.count
  }

  get groupCount(): number {
    return this.groups.length
  }

  /**
   * A copy of the chunks covering the last `us` microseconds,
   * starting at the newest keyframe at or before (end − us).
   * Recording can keep going while the copy is used.
   */
  lastWindow(us: number): T[] {
    if (!this.groups.length) return []
    const cutoff = this.endUs - us
    let start = 0
    for (let i = this.groups.length - 1; i >= 0; i--) {
      if (this.groups[i][0].timestamp <= cutoff) {
        start = i
        break
      }
    }
    return this.groups.slice(start).flat()
  }

  clear(): void {
    this.groups = []
    this.bytes = 0
    this.count = 0
  }
}
