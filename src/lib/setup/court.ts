// A pickleball court seen from above, for the Setup sheet: which line to film and where to put the phone.
// Real sizes in feet: 44 long, 20 wide, kitchen 7 from the net. No Svelte here, so it can be unit-tested.
import type { LineId } from './line'

export const COURT = { length: 44, width: 20, kitchen: 7 } as const

/** Drawing units per foot, and the margin around the court (room for the phone on the fence). */
export const SCALE = 5
export const PAD = 16

export const VIEW = { width: COURT.length * SCALE + PAD * 2, height: COURT.width * SCALE + PAD * 2 }

const x = (ft: number) => PAD + ft * SCALE
const y = (ft: number) => PAD + ft * SCALE

export interface Seg {
  x1: number
  y1: number
  x2: number
  y2: number
}

/** The line to film, drawn in Accent. The near one of each pair (bottom sideline, right baseline, right kitchen line). */
export function highlight(line: LineId): Seg {
  switch (line) {
    case 'sideline':
      return { x1: x(0), y1: y(COURT.width), x2: x(COURT.length), y2: y(COURT.width) }
    case 'baseline':
      return { x1: x(COURT.length), y1: y(0), x2: x(COURT.length), y2: y(COURT.width) }
    case 'kitchen': {
      const k = COURT.length / 2 + COURT.kitchen
      return { x1: x(k), y1: y(0), x2: x(k), y2: y(COURT.width) }
    }
  }
}

/** Where the phone goes: on the fence, in line with the line, looking along it. */
export function phoneSpot(line: LineId): { x: number; y: number; /** degrees: 0 looks right, -90 looks up */ angle: number } {
  const h = highlight(line)
  if (line === 'sideline') return { x: PAD / 2, y: h.y1, angle: 0 }
  return { x: h.x1, y: VIEW.height - PAD / 2, angle: -90 }
}

export const MOUNT_TIP: Record<LineId, string> = {
  sideline: 'Put the phone on the back fence, at the end of the sideline.',
  baseline: 'Put the phone on the side fence, at the end of the baseline.',
  kitchen: 'Put the phone on the side fence, level with the kitchen line.',
}
