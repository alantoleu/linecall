import { describe, expect, it } from 'vitest'
import { clampView, pan, pinch, RESET, zoomAt } from './zoom'

const W = 400
const H = 225

describe('zoom', () => {
  it('keeps the scale between 1x and 6x', () => {
    expect(clampView({ scale: 0.5, x: 0, y: 0 }, W, H).scale).toBe(1)
    expect(clampView({ scale: 10, x: 0, y: 0 }, W, H).scale).toBe(6)
  })

  it('never shows empty space past the video edges', () => {
    expect(clampView({ scale: 2, x: 50, y: 50 }, W, H)).toEqual({ scale: 2, x: 0, y: 0 })
    expect(clampView({ scale: 2, x: -999, y: -999 }, W, H)).toEqual({ scale: 2, x: -W, y: -H })
    expect(pan(RESET, 30, 30, W, H)).toEqual(RESET)
  })

  it('keeps the point under the finger fixed when zooming', () => {
    const at = { x: 100, y: 60 }
    const v = zoomAt(RESET, 3, at, W, H)
    expect(v.scale).toBe(3)
    // the video pixel under the finger before and after is the same
    expect((at.x - v.x) / v.scale).toBeCloseTo(100)
    expect((at.y - v.y) / v.scale).toBeCloseTo(60)
  })

  it('zooms 2x around the center', () => {
    expect(zoomAt(RESET, 2, { x: W / 2, y: H / 2 }, W, H)).toEqual({ scale: 2, x: -W / 2, y: -H / 2 })
  })

  it('pinches: spread fingers to zoom, move them to pan', () => {
    const start = { view: RESET, mid: { x: 200, y: 112 }, dist: 100 }
    const v = pinch(start, { x: 200, y: 112 }, 300, W, H)
    expect(v.scale).toBeCloseTo(3)
    const moved = pinch(start, { x: 220, y: 112 }, 300, W, H)
    expect(moved.x).toBeCloseTo(v.x + 20)
    expect(pinch(start, start.mid, 10, W, H)).toEqual(RESET)
  })

  it('pans a zoomed view', () => {
    const v = zoomAt(RESET, 2, { x: W / 2, y: H / 2 }, W, H)
    expect(pan(v, 10, -10, W, H)).toEqual({ scale: 2, x: -W / 2 + 10, y: -H / 2 - 10 })
  })
})
