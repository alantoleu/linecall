import { describe, expect, it } from 'vitest'
import { shouldDismiss } from './sheetDrag'

describe('shouldDismiss', () => {
  it('closes when dragged past a quarter of the sheet', () => {
    expect(shouldDismiss(130, 500, 0)).toBe(true)
  })

  it('springs back after a short, slow drag', () => {
    expect(shouldDismiss(60, 500, 0.1)).toBe(false)
  })

  it('closes on a quick flick down, even a short one', () => {
    expect(shouldDismiss(40, 500, 0.9)).toBe(true)
  })

  it('never closes when not dragged down', () => {
    expect(shouldDismiss(0, 500, 2)).toBe(false)
  })
})
