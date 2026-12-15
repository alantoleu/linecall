import { describe, expect, it } from 'vitest'
import { thumbTimes } from './filmstrip'

describe('filmstrip times', () => {
  it('spreads pictures over the clip on whole seconds', () => {
    expect(thumbTimes(60, 10)).toEqual([3, 9, 15, 21, 27, 33, 39, 45, 51, 57])
  })

  it('stays inside a short clip', () => {
    const t = thumbTimes(2.5, 8)
    expect(t.length).toBe(8)
    for (const x of t) expect(x).toBeGreaterThanOrEqual(0)
    for (const x of t) expect(x).toBeLessThan(2.5)
  })

  it('gives nothing for an empty clip', () => {
    expect(thumbTimes(0, 10)).toEqual([])
    expect(thumbTimes(30, 0)).toEqual([])
  })
})
