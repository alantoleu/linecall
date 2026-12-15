import { describe, expect, it } from 'vitest'
import { rovingTarget } from './roving'

describe('arrow keys in a group of choices', () => {
  it('moves to the next and previous item, wrapping around', () => {
    expect(rovingTarget(0, 3, 'ArrowRight')).toBe(1)
    expect(rovingTarget(2, 3, 'ArrowRight')).toBe(0)
    expect(rovingTarget(0, 3, 'ArrowLeft')).toBe(2)
    expect(rovingTarget(1, 3, 'ArrowUp')).toBe(0)
    expect(rovingTarget(1, 3, 'ArrowDown')).toBe(2)
  })

  it('jumps to the first and last item', () => {
    expect(rovingTarget(1, 3, 'Home')).toBe(0)
    expect(rovingTarget(0, 3, 'End')).toBe(2)
  })

  it('ignores other keys and empty groups', () => {
    expect(rovingTarget(0, 3, 'Enter')).toBeNull()
    expect(rovingTarget(0, 3, 'a')).toBeNull()
    expect(rovingTarget(0, 0, 'ArrowRight')).toBeNull()
  })
})
