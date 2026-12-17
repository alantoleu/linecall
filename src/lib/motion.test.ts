import { describe, expect, it } from 'vitest'
import { collapse, duration, reducedMotion } from './motion'

const on = () => ({ matches: true })
const off = () => ({ matches: false })

describe('motion', () => {
  it('keeps the duration when Reduce Motion is off', () => {
    expect(reducedMotion(off)).toBe(false)
    expect(duration(250, off)).toBe(250)
  })

  it('drops motion to 0 ms when Reduce Motion is on', () => {
    expect(reducedMotion(on)).toBe(true)
    expect(duration(250, on)).toBe(0)
  })

  it('treats a browser without matchMedia as motion allowed', () => {
    expect(duration(250, undefined)).toBe(250)
  })
})

describe('collapse', () => {
  it('folds from full height to nothing, fading as it goes', () => {
    const t = collapse({ offsetHeight: 64 } as HTMLElement)
    expect(t.css(1)).toContain('height: 64px')
    expect(t.css(1)).toContain('opacity: 1')
    expect(t.css(0.5)).toContain('height: 32px')
    expect(t.css(0)).toContain('height: 0px')
  })
})
