import { describe, expect, it } from 'vitest'
import { isLineId, lineLabel, loadLine, saveLine } from './line'

function memory() {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

describe('line picker', () => {
  it('remembers the picked line', () => {
    const s = memory()
    expect(loadLine(s)).toBeNull()
    saveLine('baseline', s)
    expect(loadLine(s)).toBe('baseline')
  })

  it('ignores unknown values', () => {
    const s = memory()
    s.setItem('linecall.line', 'net')
    expect(loadLine(s)).toBeNull()
    expect(isLineId('kitchen')).toBe(true)
    expect(isLineId(3)).toBe(false)
  })

  it('survives blocked storage', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }
    expect(loadLine(broken)).toBeNull()
    expect(() => saveLine('sideline', broken)).not.toThrow()
  })

  it('labels lines', () => {
    expect(lineLabel('kitchen')).toBe('Kitchen line')
    expect(lineLabel(null)).toBe('')
  })
})
