import { describe, expect, it } from 'vitest'
import { clampView, containRect, fillScale, fillView, pan, pinch, RESET, zoomAt } from './zoom'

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

describe('fill the box', () => {
  // A portrait video (9:16) in a box that is wider than that: bars on the left and right.
  const BW = 360
  const BH = 500
  const c = containRect(BW, BH, 1080, 1920)

  it('finds where the letterboxed picture sits', () => {
    expect(c.h).toBeCloseTo(BH)
    expect(c.w).toBeCloseTo(281.25)
    expect(c.x).toBeCloseTo((BW - 281.25) / 2)
  })

  it('zooms just enough to cover the box', () => {
    expect(fillScale(BW, BH, c)).toBeCloseTo(BW / 281.25)
    expect(fillScale(BW, BH, containRect(BW, BH, 360, 500))).toBe(1)
  })

  it('fills edge to edge with no bars, centered', () => {
    const v = fillView(BW, BH, c)
    expect(v.x + c.x * v.scale).toBeCloseTo(0) // picture's left edge at the box's left edge
    expect(v.x + (c.x + c.w) * v.scale).toBeCloseTo(BW) // and right edge at the right edge
    expect(v.y).toBeCloseTo((BH - BH * v.scale) / 2) // centered top to bottom
  })

  it('pans up and down but never shows a bar', () => {
    const v = fillView(BW, BH, c)
    const left = pan(v, 500, 0, BW, BH, c)
    expect(left.x + c.x * left.scale).toBeCloseTo(0)
    const top = pan(v, 0, 999, BW, BH, c)
    expect(top.y).toBeCloseTo(0)
    const bottom = pan(v, 0, -999, BW, BH, c)
    expect(bottom.y).toBeCloseTo(BH - BH * v.scale)
  })

  it('keeps a small picture centered at 1x', () => {
    expect(clampView({ scale: 1, x: 40, y: 0 }, BW, BH, c)).toEqual(RESET)
  })
})
