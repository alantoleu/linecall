import { describe, expect, it } from 'vitest'
import { RingBuffer, type BufferedChunk } from './ringBuffer'

const S = 1_000_000 // 1 second in microseconds

/** Simulates a camera: `seconds` of video at `fps`, keyframe every second, 1000 bytes per frame. */
function fill(buf: RingBuffer<BufferedChunk>, seconds: number, fps = 60, startUs = 0) {
  const frameUs = S / fps
  for (let i = 0; i < seconds * fps; i++) {
    buf.push({
      type: i % fps === 0 ? 'key' : 'delta',
      timestamp: startUs + Math.round(i * frameUs),
      duration: Math.round(frameUs),
      byteLength: 1000,
    })
  }
}

describe('RingBuffer', () => {
  it('starts empty', () => {
    const buf = new RingBuffer(24 * S)
    expect(buf.durationUs).toBe(0)
    expect(buf.byteLength).toBe(0)
    expect(buf.lastWindow(20 * S)).toEqual([])
  })

  it('ignores delta chunks before the first keyframe', () => {
    const buf = new RingBuffer(24 * S)
    expect(buf.push({ type: 'delta', timestamp: 0, duration: 16_667, byteLength: 10 })).toBe(false)
    expect(buf.chunkCount).toBe(0)
  })

  it('keeps everything while under the limit', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 10)
    expect(buf.chunkCount).toBe(600)
    expect(buf.groupCount).toBe(10)
    expect(buf.byteLength).toBe(600_000)
  })

  it('after a long recording keeps about 24 s, never less', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 600) // 10 minutes
    expect(buf.durationUs).toBeGreaterThanOrEqual(24 * S)
    expect(buf.durationUs).toBeLessThan(26 * S)
    expect(buf.byteLength).toBe(buf.chunkCount * 1000)
  })

  it('always starts with a keyframe after trimming', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 100)
    expect(buf.lastWindow(1000 * S)[0].type).toBe('key')
  })

  it('save window covers at least 20 s and starts on a keyframe', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 100)
    const win = buf.lastWindow(20 * S)
    const first = win[0]
    const last = win.at(-1)!
    expect(first.type).toBe('key')
    expect(last.timestamp + last.duration - first.timestamp).toBeGreaterThanOrEqual(20 * S)
    expect(last.timestamp + last.duration - first.timestamp).toBeLessThan(21 * S + 1)
  })

  it('save window returns everything when less than 20 s is recorded', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 5)
    expect(buf.lastWindow(20 * S)).toHaveLength(300)
  })

  it('save window is a copy: recording more does not change it', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 30)
    const win = buf.lastWindow(20 * S)
    const length = win.length
    fill(buf, 30, 60, 30 * S)
    expect(win).toHaveLength(length)
  })

  it('clear empties the buffer', () => {
    const buf = new RingBuffer(24 * S)
    fill(buf, 5)
    buf.clear()
    expect(buf.chunkCount).toBe(0)
    expect(buf.durationUs).toBe(0)
  })
})
