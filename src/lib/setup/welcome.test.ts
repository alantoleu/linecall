import { describe, expect, it } from 'vitest'
import { markWelcomed, welcomed } from './welcome'

function memory(start: Record<string, string> = {}) {
  const data = { ...start }
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v) }
}

describe('first-run welcome', () => {
  it('shows on a first visit, then never again', () => {
    const s = memory()
    expect(welcomed(s)).toBe(false)
    markWelcomed(s)
    expect(welcomed(s)).toBe(true)
  })

  it('skips people who already used Linecall (a line is picked)', () => {
    expect(welcomed(memory({ 'linecall.line': 'baseline' }))).toBe(true)
  })

  it('shows when storage is blocked, and saving never throws', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }
    expect(welcomed(blocked)).toBe(false)
    expect(() => markWelcomed(blocked)).not.toThrow()
    expect(welcomed(undefined)).toBe(false)
  })
})
