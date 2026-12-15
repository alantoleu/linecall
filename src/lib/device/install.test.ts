import { describe, expect, it } from 'vitest'
import { hideTip, installKind, isIos, tipHidden } from './install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'

describe('install tip', () => {
  it('knows iPhone and iPad', () => {
    expect(isIos(IPHONE, 5)).toBe(true)
    expect(isIos(IPAD, 5)).toBe(true)
    expect(isIos(IPAD, 0)).toBe(false) // a real Mac
    expect(isIos(ANDROID, 5)).toBe(false)
  })

  it('picks the right tip', () => {
    const base = { maxTouchPoints: 5, standalone: false, canPrompt: false }
    expect(installKind({ ...base, userAgent: IPHONE })).toBe('ios')
    expect(installKind({ ...base, userAgent: IPHONE, standalone: true })).toBe('installed')
    expect(installKind({ ...base, userAgent: ANDROID, canPrompt: true })).toBe('prompt')
    expect(installKind({ ...base, userAgent: ANDROID })).toBe('other')
  })

  it('remembers when it was closed', () => {
    const m = new Map<string, string>()
    const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
    expect(tipHidden(s)).toBe(false)
    hideTip(s)
    expect(tipHidden(s)).toBe(true)
  })
})
