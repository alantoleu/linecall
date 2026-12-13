import { describe, expect, it } from 'vitest'
import { rotationHint } from './camera'

const preview = (videoWidth: number, videoHeight: number) => ({ videoWidth, videoHeight }) as HTMLVideoElement

describe('rotationHint', () => {
  it('turns 90° when the phone is upright but frames are landscape (iPhone)', () => {
    expect(rotationHint(preview(1080, 1920), 1920, 1080)).toBe(90)
  })
  it('does not turn when preview and frames match', () => {
    expect(rotationHint(preview(1920, 1080), 1920, 1080)).toBe(0)
    expect(rotationHint(preview(1080, 1920), 1080, 1920)).toBe(0)
  })
  it('does not turn when sizes are unknown', () => {
    expect(rotationHint(null, 1920, 1080)).toBe(0)
    expect(rotationHint(preview(0, 0), 1920, 1080)).toBe(0)
  })
})
