import { describe, expect, it } from 'vitest'
import { isSaveKey } from './remoteKeys'

const key = (k: string, extra: Partial<KeyboardEvent> = {}) =>
  ({ key: k, repeat: false, altKey: false, ctrlKey: false, metaKey: false, ...extra }) as KeyboardEvent

describe('remote Save keys', () => {
  it('saves on page-turner and keyboard keys', () => {
    for (const k of ['PageDown', 'PageUp', 'ArrowRight', 'ArrowLeft', ' ', 'Enter']) expect(isSaveKey(key(k))).toBe(true)
  })
  it('ignores other keys, held keys and shortcuts', () => {
    expect(isSaveKey(key('a'))).toBe(false)
    expect(isSaveKey(key('PageDown', { repeat: true }))).toBe(false)
    expect(isSaveKey(key('ArrowRight', { metaKey: true }))).toBe(false)
  })
  it('leaves keys to a control that has keyboard focus', () => {
    for (const k of ['Enter', ' ', 'ArrowRight', 'PageDown']) expect(isSaveKey(key(k), true)).toBe(false)
  })
})
