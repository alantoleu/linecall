import { describe, expect, it } from 'vitest'
import { HealthMonitor } from './health'

function feed(m: HealthMonitor, seconds: number, fps: (t: number) => number, skipped: (t: number) => number = () => 0) {
  for (let t = 0; t <= seconds; t += 0.5) m.add({ t, fps: fps(t), skippedTotal: skipped(t) })
}

describe('HealthMonitor', () => {
  it('stays calm at a steady 60 fps', () => {
    const m = new HealthMonitor(60)
    feed(m, 120, () => 59)
    expect(m.struggling).toBe(false)
  })

  it('ignores a short dip', () => {
    const m = new HealthMonitor(60)
    feed(m, 60, (t) => (t > 20 && t < 24 ? 30 : 60))
    expect(m.struggling).toBe(false)
  })

  it('flags 10 s of low frames', () => {
    const m = new HealthMonitor(60)
    feed(m, 60, (t) => (t > 20 ? 40 : 60))
    expect(m.struggling).toBe(true)
    expect(Math.round(m.recentFps)).toBe(40)
  })

  it('flags an encoder that keeps skipping frames', () => {
    const m = new HealthMonitor(60)
    feed(m, 40, () => 60, (t) => Math.max(0, (t - 5) * 15))
    expect(m.struggling).toBe(true)
  })

  it('ignores the warm-up and resets', () => {
    const m = new HealthMonitor(60)
    feed(m, 2.5, () => 10)
    expect(m.struggling).toBe(false)
    feed(m, 30, () => 20)
    expect(m.struggling).toBe(true)
    m.reset()
    expect(m.struggling).toBe(false)
  })
})
