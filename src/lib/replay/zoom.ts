// Pinch zoom and pan math for the replay video. Pure functions, so they can be unit-tested.
// The view is drawn with `transform: translate(x, y) scale(scale)` and `transform-origin: 0 0`.

export const MIN_SCALE = 1
export const MAX_SCALE = 6

export interface View {
  scale: number
  x: number
  y: number
}

export interface Point {
  x: number
  y: number
}

export const RESET: View = { scale: 1, x: 0, y: 0 }

/** Keeps the scale in 1–6x and the zoomed video covering the whole box (no empty edges). */
export function clampView(v: View, width: number, height: number): View {
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, v.scale))
  const x = Math.min(0, Math.max(width - width * scale, v.x))
  const y = Math.min(0, Math.max(height - height * scale, v.y))
  return { scale, x: x || 0, y: y || 0 }
}

/** Zooms to `scale`, keeping the point `at` (in box pixels) fixed under the finger. */
export function zoomAt(v: View, scale: number, at: Point, width: number, height: number): View {
  const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale))
  const cx = (at.x - v.x) / v.scale
  const cy = (at.y - v.y) / v.scale
  return clampView({ scale: s, x: at.x - cx * s, y: at.y - cy * s }, width, height)
}

export function pan(v: View, dx: number, dy: number, width: number, height: number): View {
  return clampView({ scale: v.scale, x: v.x + dx, y: v.y + dy }, width, height)
}

/**
 * Two-finger pinch. `start` is the view and finger midpoint/distance when the pinch began,
 * `mid`/`dist` are the current ones. Zooms with the spread and pans with the midpoint.
 */
export function pinch(
  start: { view: View; mid: Point; dist: number },
  mid: Point,
  dist: number,
  width: number,
  height: number,
): View {
  const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, start.view.scale * (dist / Math.max(1, start.dist))))
  const cx = (start.mid.x - start.view.x) / start.view.scale
  const cy = (start.mid.y - start.view.y) / start.view.scale
  return clampView({ scale: s, x: mid.x - cx * s, y: mid.y - cy * s }, width, height)
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
