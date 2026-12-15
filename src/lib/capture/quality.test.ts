import { describe, expect, it } from 'vitest'
import { LOWER_FOR_MS, qualityOrder, QUALITY_ORDER, rememberLowerQuality, shouldLowerQuality, startBestQuality } from './quality'

const named = (name: string) => Object.assign(new Error(name), { name })

describe('startBestQuality', () => {
  it('starts at 1080p when it works', async () => {
    const { resolution } = await startBestQuality(async () => 'ok')
    expect(resolution.label).toBe('1080p')
  })

  it('falls back to 720p when 1080p fails', async () => {
    const tried: string[] = []
    const { resolution } = await startBestQuality(async (r) => {
      tried.push(r.label)
      if (r.label === '1080p') throw named('OverconstrainedError')
      return 'ok'
    })
    expect(tried).toEqual(['1080p', '720p'])
    expect(resolution.label).toBe('720p')
  })

  it('does not retry when camera permission is refused', async () => {
    let calls = 0
    await expect(
      startBestQuality(async () => {
        calls++
        throw named('NotAllowedError')
      }),
    ).rejects.toThrow('NotAllowedError')
    expect(calls).toBe(1)
  })

  it('throws the last error when every resolution fails', async () => {
    await expect(startBestQuality(async (r) => Promise.reject(named(`fail ${r.label}`)))).rejects.toThrow('fail 720p')
    expect(QUALITY_ORDER.map((r) => r.label)).toEqual(['1080p', '720p'])
  })
})

describe('stepping down after a struggle', () => {
  const mem = () => {
    const m = new Map<string, string>()
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
  }
  it('opens at 720p for a few hours, then tries 1080p again', () => {
    const s = mem()
    expect(shouldLowerQuality(1000, s)).toBe(false)
    rememberLowerQuality(1000, s)
    expect(shouldLowerQuality(1000 + 60_000, s)).toBe(true)
    expect(shouldLowerQuality(1000 + LOWER_FOR_MS + 1, s)).toBe(false)
    expect(qualityOrder(true).map((r) => r.label)).toEqual(['720p'])
    expect(qualityOrder(false).map((r) => r.label)).toEqual(['1080p', '720p'])
  })
})
