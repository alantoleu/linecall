import { describe, expect, it } from 'vitest'
import { dropPercent, FrameStats } from './frameStats'

const S = 1_000_000

describe('FrameStats', () => {
  it('measures a steady 60 fps', () => {
    const stats = new FrameStats(60)
    for (let i = 0; i < 600; i++) stats.add(Math.round((i * S) / 60))
    expect(stats.fps).toBe(60)
    expect(stats.averageFps).toBeCloseTo(60, 1)
    expect(stats.missing).toBe(0)
    expect(stats.minFps).toBe(60)
  })

  it('counts missing frames from gaps', () => {
    const stats = new FrameStats(60)
    const frame = S / 60
    stats.add(0)
    stats.add(frame) // normal
    stats.add(frame * 4) // 2 frames missing
    expect(stats.missing).toBe(2)
  })

  it('finds the slowest second after warm-up', () => {
    const stats = new FrameStats(60, 0)
    let t = 0
    for (let sec = 0; sec < 5; sec++) {
      const fps = sec === 2 ? 30 : 60
      for (let i = 0; i < fps; i++) {
        stats.add(Math.round(t))
        t += S / fps
      }
    }
    expect(stats.minFps).toBe(30)
  })

  it('ignores slow frames during warm-up', () => {
    const stats = new FrameStats(60, 3 * S)
    let t = 0
    for (let sec = 0; sec < 6; sec++) {
      const fps = sec === 0 ? 20 : 60
      for (let i = 0; i < fps; i++) {
        stats.add(Math.round(t))
        t += S / fps
      }
    }
    expect(stats.minFps).toBe(60)
  })
})

describe('dropPercent', () => {
  it('is 0 with nothing recorded', () => expect(dropPercent(0, 0)).toBe(0))
  it('is 1% for 1 lost in 100', () => expect(dropPercent(99, 1)).toBeCloseTo(1))
})
