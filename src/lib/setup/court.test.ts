import { describe, expect, it } from 'vitest'
import { LINES } from './line'
import { COURT, highlight, PAD, phoneSpot, SCALE, VIEW } from './court'

describe('court diagram', () => {
  it('puts the kitchen line 7 ft past the net', () => {
    const k = highlight('kitchen')
    expect(k.x1).toBe(PAD + (COURT.length / 2 + 7) * SCALE)
    expect(k.x1).toBe(k.x2)
  })

  it('puts the phone outside the court, in line with the chosen line', () => {
    for (const { id } of LINES) {
      const h = highlight(id)
      const p = phoneSpot(id)
      const vertical = h.x1 === h.x2
      if (vertical) expect(p.x).toBe(h.x1)
      else expect(p.y).toBe(h.y1)
      const inside = p.x > PAD && p.x < VIEW.width - PAD && p.y > PAD && p.y < VIEW.height - PAD
      expect(inside).toBe(false)
    }
  })
})
