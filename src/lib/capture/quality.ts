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
