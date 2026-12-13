import { describe, expect, it } from 'vitest'
import { QUALITY_ORDER, startBestQuality } from './quality'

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
