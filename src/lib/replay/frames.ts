// Frame-accurate stepping. Uses the real timestamp of every frame in the clip
// (cameras don't deliver frames at exactly 1/60 s, so counting by 1/fps would drift).

/** A small tolerance for float rounding, 0.1 ms, far under one frame (16.7 ms at 60 fps). */
const EPS = 0.0001

export function clampFrame(times: ArrayLike<number>, index: number): number {
  return Math.max(0, Math.min(times.length - 1, Math.round(index)))
}

/** Index of the frame shown at time t (seconds): the last frame that starts at or before t. */
export function frameAt(times: ArrayLike<number>, t: number): number {
  const n = times.length
  if (n === 0 || t <= times[0]) return 0
  let lo = 0
  let hi = n - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (times[mid] <= t + EPS) lo = mid
    else hi = mid - 1
  }
  return lo
}

/**
 * Where to seek to show frame i. The middle of the frame, not its start,
 * so float rounding in the browser can't land on the frame before.
 */
export function seekTime(times: ArrayLike<number>, index: number, duration: number): number {
  if (times.length === 0) return 0
  const i = clampFrame(times, index)
  const start = times[i]
  const end = i + 1 < times.length ? times[i + 1] : Math.max(duration, start)
  return (start + end) / 2
}

/** The frame `seconds` away from frame `index` (negative goes back), clamped to the clip. */
export function jumpFrame(times: ArrayLike<number>, index: number, seconds: number): number {
  if (times.length === 0) return 0
  const i = clampFrame(times, index)
  return frameAt(times, Math.max(0, times[i] + seconds))
}
