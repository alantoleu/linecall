import { describe, expect, it } from 'vitest'
import { clampFrame, frameAt, jumpFrame, seekTime } from './frames'

// Uneven gaps on purpose, like a real camera.
const times = [0, 0.0167, 0.0334, 0.0505, 0.0668]

describe('frames', () => {
  it('finds the frame shown at a time', () => {
    expect(frameAt(times, 0)).toBe(0)
    expect(frameAt(times, 0.01)).toBe(0)
    expect(frameAt(times, 0.0167)).toBe(1)
    expect(frameAt(times, 0.05)).toBe(2)
    expect(frameAt(times, 0.0505)).toBe(3)
    expect(frameAt(times, 5)).toBe(4)
    expect(frameAt(times, -1)).toBe(0)
    expect(frameAt([], 1)).toBe(0)
  })

  it('tolerates float rounding at a frame start', () => {
    expect(frameAt(times, 0.0334 - 0.0000001)).toBe(2)
  })

  it('seeks to the middle of a frame, and that time maps back to the same frame', () => {
    for (let i = 0; i < times.length; i++) {
      const t = seekTime(times, i, 0.0835)
      expect(frameAt(times, t)).toBe(i)
    }
    expect(seekTime(times, 1, 0.0835)).toBeCloseTo((0.0167 + 0.0334) / 2)
    expect(seekTime(times, 4, 0.0835)).toBeCloseTo((0.0668 + 0.0835) / 2)
  })

  it('clamps out-of-range frames', () => {
    expect(clampFrame(times, -3)).toBe(0)
    expect(clampFrame(times, 99)).toBe(4)
    expect(seekTime(times, 99, 0.0835)).toBe(seekTime(times, 4, 0.0835))
    expect(seekTime([], 3, 1)).toBe(0)
  })

  it('steps one frame at a time across a 60 fps clip without drift', () => {
    const clip = Array.from({ length: 1200 }, (_, i) => i * 0.016_68) // a camera running at ~59.95 fps
    let f = 0
    for (let k = 0; k < 1199; k++) f = frameAt(clip, seekTime(clip, f + 1, 20.02))
    expect(f).toBe(1199)
  })
})

describe('jumpFrame', () => {
  const times = Array.from({ length: 600 }, (_, i) => i / 60) // 10 s at 60 fps
  it('jumps 5 s back and forward', () => {
    expect(jumpFrame(times, 400, -5)).toBe(100)
    expect(jumpFrame(times, 100, 5)).toBe(400)
  })
  it('stops at the ends', () => {
    expect(jumpFrame(times, 60, -5)).toBe(0)
    expect(jumpFrame(times, 500, 5)).toBe(599)
    expect(jumpFrame([], 3, 5)).toBe(0)
  })
})
