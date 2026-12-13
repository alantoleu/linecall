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

/** Where the picture sits inside the box at 1x (the video is letterboxed). Defaults to the whole box. */
export interface Content {
  x: number
  y: number
  w: number
  h: number
}

/** The picture's place in a box, when a video of size vw × vh is shown whole (object-fit: contain). */
export function containRect(boxW: number, boxH: number, vw: number, vh: number): Content {
  if (!boxW || !boxH || !vw || !vh) return { x: 0, y: 0, w: boxW, h: boxH }
  const s = Math.min(boxW / vw, boxH / vh)
  const w = vw * s
  const h = vh * s
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h }
}

/** The zoom that makes the picture fill the whole box, cropping the long side (object-fit: cover). */
export function fillScale(boxW: number, boxH: number, c: Content): number {
  if (!c.w || !c.h) return 1
  return Math.min(MAX_SCALE, Math.max(boxW / c.w, boxH / c.h))
}

/** One axis: if the picture is bigger than the box, it must cover the box; if smaller, it stays centered. */
function clampAxis(t: number, box: number, start: number, size: number, scale: number): number {
  if (size * scale >= box - 0.5) return Math.min(-start * scale, Math.max(box - (start + size) * scale, t))
  return (box - size * scale) / 2 - start * scale
}

/** Keeps the scale in 1–6x and never shows empty space past the picture's edges once it is big enough. */
export function clampView(v: View, width: number, height: number, c?: Content): View {
  const r = c ?? { x: 0, y: 0, w: width, h: height }
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, v.scale))
  const x = clampAxis(v.x, width, r.x, r.w, scale)
  const y = clampAxis(v.y, height, r.y, r.h, scale)
  return { scale, x: x || 0, y: y || 0 }
}

/** Zooms to `scale`, keeping the point `at` (in box pixels) fixed under the finger. */
export function zoomAt(v: View, scale: number, at: Point, width: number, height: number, c?: Content): View {
  const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale))
  const cx = (at.x - v.x) / v.scale
  const cy = (at.y - v.y) / v.scale
  return clampView({ scale: s, x: at.x - cx * s, y: at.y - cy * s }, width, height, c)
}

export function pan(v: View, dx: number, dy: number, width: number, height: number, c?: Content): View {
  return clampView({ scale: v.scale, x: v.x + dx, y: v.y + dy }, width, height, c)
}

/** The view that fills the box with the picture, centered. */
export function fillView(width: number, height: number, c: Content): View {
  return zoomAt(RESET, fillScale(width, height, c), { x: width / 2, y: height / 2 }, width, height, c)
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
  c?: Content,
): View {
  const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, start.view.scale * (dist / Math.max(1, start.dist))))
  const cx = (start.mid.x - start.view.x) / start.view.scale
  const cy = (start.mid.y - start.view.y) / start.view.scale
  return clampView({ scale: s, x: mid.x - cx * s, y: mid.y - cy * s }, width, height, c)
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
