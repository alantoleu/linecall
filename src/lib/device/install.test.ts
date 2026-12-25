import { describe, expect, it } from 'vitest'
import { androidBrowser, hideTip, installKind, isIos, tipHidden } from './install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
const SAMSUNG = 'Mozilla/5.0 (Linux; Android 15; SAMSUNG SM-S931U) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36'
const EDGE = ANDROID + ' EdgA/143.0.0.0'
const FIREFOX = 'Mozilla/5.0 (Android 15; Mobile; rv:145.0) Gecko/145.0 Firefox/145.0'
const IN_APP = 'Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36'
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'

describe('install tip', () => {
  it('knows iPhone and iPad', () => {
    expect(isIos(IPHONE, 5)).toBe(true)
    expect(isIos(IPAD, 5)).toBe(true)
    expect(isIos(IPAD, 0)).toBe(false) // a real Mac
    expect(isIos(ANDROID, 5)).toBe(false)
  })

  it("knows Android's built-in browsers", () => {
    expect(androidBrowser(ANDROID)).toBe('chrome')
    expect(androidBrowser(SAMSUNG)).toBe('samsung')
    for (const ua of [EDGE, FIREFOX, IN_APP, WINDOWS, IPHONE]) expect(androidBrowser(ua)).toBe(null)
  })

  it('picks the right tip', () => {
    const base = { maxTouchPoints: 5, standalone: false, canPrompt: false }
    expect(installKind({ ...base, userAgent: IPHONE })).toBe('ios')
    expect(installKind({ ...base, userAgent: IPHONE, standalone: true })).toBe('installed')
    expect(installKind({ ...base, userAgent: ANDROID, canPrompt: true })).toBe('prompt')
    expect(installKind({ ...base, userAgent: ANDROID })).toBe('chrome') // no prompt: show the steps
    expect(installKind({ ...base, userAgent: ANDROID, standalone: true })).toBe('installed')
    expect(installKind({ ...base, userAgent: SAMSUNG, canPrompt: true })).toBe('prompt')
    expect(installKind({ ...base, userAgent: SAMSUNG })).toBe('samsung')
    expect(installKind({ ...base, userAgent: EDGE })).toBe('other')
    expect(installKind({ ...base, userAgent: WINDOWS })).toBe('other')
  })

  it('remembers when it was closed', () => {
    const m = new Map<string, string>()
    const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
    expect(tipHidden(s)).toBe(false)
    hideTip(s)
    expect(tipHidden(s)).toBe(true)
  })
})
