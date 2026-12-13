import { describe, expect, it } from 'vitest'
import { clipTime, groupByDay, thumbTime } from './format'

const now = new Date(2026, 11, 12, 20, 0).getTime()

describe('clipTime', () => {
  it('says Today and Yesterday', () => {
    expect(clipTime(new Date(2026, 11, 12, 19, 4).getTime(), now, 'en-US')).toBe('Today, 7:04 PM')
    expect(clipTime(new Date(2026, 11, 11, 9, 30).getTime(), now, 'en-US')).toBe('Yesterday, 9:30 AM')
  })

  it('shows the date for older clips, and the year only if it is not this year', () => {
    expect(clipTime(new Date(2026, 11, 10, 19, 4).getTime(), now, 'en-US')).toBe('Dec 10, 7:04 PM')
    expect(clipTime(new Date(2025, 11, 10, 19, 4).getTime(), now, 'en-US')).toBe('Dec 10, 2025, 7:04 PM')
  })
})

describe('groupByDay', () => {
  it('groups clips by day and keeps newest first', () => {
    const at = (d: number, h: number) => ({ createdAt: new Date(2026, 11, d, h).getTime() })
    const groups = groupByDay([at(12, 19), at(12, 9), at(11, 22), at(9, 8)], now, 'en-US')
    expect(groups.map((g) => [g.day, g.clips.length])).toEqual([
      ['Today', 2],
      ['Yesterday', 1],
      ['Dec 9', 1],
    ])
  })
})

describe('thumbTime', () => {
  it('uses the bounce mark when there is one', () => {
    expect(thumbTime(20, 12.5)).toBe(12.5)
    expect(thumbTime(20, 0)).toBe(0)
  })

  it('otherwise uses 5 s before the end', () => {
    expect(thumbTime(20, null)).toBe(15)
    expect(thumbTime(3, null)).toBe(0)
  })
})
