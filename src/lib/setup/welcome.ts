// First-run welcome: shown once, before the camera is asked for (PRD flow 1). No Svelte here, so it can be unit-tested.
import { loadLine } from './line'

const KEY = 'linecall.welcomed'

/**
 * True if this phone has seen the welcome. People who already picked a line used Linecall
 * before the welcome existed, so they skip it too.
 */
export function welcomed(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): boolean {
  try {
    return storage?.getItem(KEY) === '1' || loadLine(storage) !== null
  } catch {
    return false
  }
}

export function markWelcomed(storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(KEY, '1')
  } catch {
    // Private mode or storage full: the welcome may show again next visit.
  }
}
