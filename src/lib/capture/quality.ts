// Auto quality: players never pick a resolution. Try the best one first, then step down.
import type { Resolution } from './camera'

/** Best first. 1080p passed the Phase 1 test on iPhone; 720p is the fallback. */
export const QUALITY_ORDER: readonly Resolution[] = [
  { label: '1080p', width: 1920, height: 1080 },
  { label: '720p', width: 1280, height: 720 },
]

/**
 * Calls `tryStart` with each resolution in order until one works.
 * A permission refusal is not retried: a lower resolution won't change the answer.
 */
export async function startBestQuality<T>(
  tryStart: (res: Resolution) => Promise<T>,
  order: readonly Resolution[] = QUALITY_ORDER,
): Promise<{ result: T; resolution: Resolution }> {
  let lastError: unknown = new Error('No resolution to try')
  for (const res of order) {
    try {
      return { result: await tryStart(res), resolution: res }
    } catch (e) {
      lastError = e
      if (e instanceof Error && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) break
    }
  }
  throw lastError
}

const LOWER_KEY = 'linecall.lowerQuality'
/** A step down lasts this long: heat passes, so the next session tries 1080p again. */
export const LOWER_FOR_MS = 3 * 60 * 60 * 1000

/** Resolutions to try: 720p only, if recording struggled recently. */
export function qualityOrder(lower: boolean): readonly Resolution[] {
  return lower ? QUALITY_ORDER.slice(1) : QUALITY_ORDER
}

/** Remembers that recording struggled, so the camera opens at 720p next time. */
export function rememberLowerQuality(now = Date.now(), storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    storage?.setItem(LOWER_KEY, String(now))
  } catch {
    /* storage blocked: the step down lasts until the app closes */
  }
}

export function shouldLowerQuality(now = Date.now(), storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): boolean {
  try {
    const at = Number(storage?.getItem(LOWER_KEY))
    return at > 0 && now - at < LOWER_FOR_MS
  } catch {
    return false
  }
}
