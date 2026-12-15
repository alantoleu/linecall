// Which court line the camera faces. A label only: it names the clips, it does not change the video.
// No Svelte here, so it can be unit-tested.

export type LineId = 'sideline' | 'baseline' | 'kitchen'

export const LINES: readonly { id: LineId; label: string }[] = [
  { id: 'sideline', label: 'Sideline' },
  { id: 'baseline', label: 'Baseline' },
  { id: 'kitchen', label: 'Kitchen line' },
]

const KEY = 'linecall.line'

export function isLineId(v: unknown): v is LineId {
  return LINES.some((l) => l.id === v)
}

export function lineLabel(id: LineId | null | undefined): string {
  return LINES.find((l) => l.id === id)?.label ?? ''
}

/** The line picked last time, or null if none yet (or storage is blocked). */
export function loadLine(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): LineId | null {
  try {
    const v = storage?.getItem(KEY)
    return isLineId(v) ? v : null
  } catch {
    return null
  }
}

export function saveLine(id: LineId, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(KEY, id)
  } catch {
    // Private mode or storage full: the pick still holds until the app closes.
  }
}
