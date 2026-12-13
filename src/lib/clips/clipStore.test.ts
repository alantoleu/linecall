import { describe, expect, it } from 'vitest'
import { ClipStore, MemoryBackend, formatBytes, newClipId, type ClipMeta } from './clipStore'

function meta(createdAt: number, extra: Partial<ClipMeta> = {}): Omit<ClipMeta, 'id'> {
  return {
    createdAt,
    call: 'none',
    bounceTime: null,
    bytes: 25_000_000,
    durationSeconds: 20,
    frames: 1200,
    width: 1920,
    height: 1080,
    rotation: 0,
    frameTimes: new Float64Array([0, 1 / 60, 2 / 60]),
    ...extra,
  }
}

const video = () => new Blob([new Uint8Array([1, 2, 3])], { type: 'video/mp4' })

describe('ClipStore', () => {
  it('saves a clip and gets it back with its video', async () => {
    const store = new ClipStore(new MemoryBackend())
    const saved = await store.save(meta(1000), video())
    const got = await store.get(saved.id)
    expect(got?.meta.createdAt).toBe(1000)
    expect(got?.meta.frameTimes[1]).toBeCloseTo(1 / 60)
    expect(got?.video.size).toBe(3)
  })

  it('lists clips newest first', async () => {
    const store = new ClipStore(new MemoryBackend())
    await store.save(meta(1000), video())
    await store.save(meta(3000), video())
    await store.save(meta(2000), video())
    expect((await store.list()).map((c) => c.createdAt)).toEqual([3000, 2000, 1000])
  })

  it('updates the call and bounce mark', async () => {
    const store = new ClipStore(new MemoryBackend())
    const { id } = await store.save(meta(1000), video())
    await store.update(id, { call: 'out', bounceTime: 4.5 })
    const got = await store.get(id)
    expect(got?.meta.call).toBe('out')
    expect(got?.meta.bounceTime).toBe(4.5)
  })

  it('returns undefined when updating a clip that is gone', async () => {
    const store = new ClipStore(new MemoryBackend())
    expect(await store.update('nope', { call: 'in' })).toBeUndefined()
  })

  it('deletes the clip and its video', async () => {
    const backend = new MemoryBackend()
    const store = new ClipStore(backend)
    const { id } = await store.save(meta(1000), video())
    await store.delete(id)
    expect(await store.get(id)).toBeUndefined()
    expect(backend.videos.size).toBe(0)
    expect(await store.list()).toEqual([])
  })
})

describe('newClipId', () => {
  it('makes different ids for clips saved at the same moment', () => {
    expect(newClipId(5)).not.toBe(newClipId(5))
  })
})

describe('formatBytes', () => {
  it('shows MB under 1 GB and GB above', () => {
    expect(formatBytes(24_600_000)).toBe('25 MB')
    expect(formatBytes(1_230_000_000)).toBe('1.2 GB')
    expect(formatBytes(10)).toBe('1 MB')
  })
})
