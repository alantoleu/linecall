import { describe, expect, it } from 'vitest'
import type { ClipMeta } from './clipStore'
import { optimistic, withClip, withoutClip } from './optimistic'

const clip = (id: string, createdAt: number): ClipMeta => ({
  id,
  createdAt,
  call: 'none',
  bounceTime: null,
  bytes: 1,
  durationSeconds: 60,
  frames: 1,
  width: 1,
  height: 1,
  rotation: 0,
  frameTimes: new Float64Array(),
})

describe('optimistic', () => {
  it('shows the change before the work finishes and keeps it on success', async () => {
    let shown = 'Keep'
    let release!: () => void
    const p = optimistic(
      () => {
        shown = 'Kept'
        return () => (shown = 'Keep')
      },
      () => new Promise<void>((r) => (release = r)),
    )
    expect(shown).toBe('Kept') // right away, while the work is still running
    release()
    await p
    expect(shown).toBe('Kept')
  })

  it('undoes the change and passes the error on when the work fails', async () => {
    let shown = 'Keep'
    const p = optimistic(
      () => {
        shown = 'Kept'
        return () => (shown = 'Keep')
      },
      async () => {
        throw new Error('Disk full')
      },
    )
    await expect(p).rejects.toThrow('Disk full')
    expect(shown).toBe('Keep')
  })
})

describe('clip list updates', () => {
  const a = clip('a', 3)
  const b = clip('b', 2)
  const c = clip('c', 1)

  it('removes only the deleted clip and keeps the same objects for the rest', () => {
    const next = withoutClip([a, b, c], 'b')
    expect(next.map((x) => x.id)).toEqual(['a', 'c'])
    expect(next[0]).toBe(a)
    expect(next[1]).toBe(c)
  })

  it('puts a clip back in its place, newest first', () => {
    expect(withClip([a, c], b).map((x) => x.id)).toEqual(['a', 'b', 'c'])
  })

  it('replaces a changed clip instead of adding it twice', () => {
    const next = withClip([a, b, c], { ...b, call: 'out' })
    expect(next.map((x) => x.id)).toEqual(['a', 'b', 'c'])
    expect(next[1].call).toBe('out')
  })
})
