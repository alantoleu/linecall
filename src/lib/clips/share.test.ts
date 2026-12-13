import { describe, expect, it } from 'vitest'
import { clipFileName } from './share'

describe('clipFileName', () => {
  it('uses local date and time with zero padding', () => {
    const t = new Date(2026, 0, 5, 9, 3).getTime()
    expect(clipFileName(t)).toBe('linecall-2026-01-05-0903.mp4')
  })
})
