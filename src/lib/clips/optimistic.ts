// Optimistic updates: show a change on screen right away, then do the slow work (IndexedDB) behind it.
// If the work fails, the change is undone, so the screen never shows something that didn't happen.
import type { ClipMeta } from './clipStore'

/**
 * Runs `apply` now and `work` after. If `work` fails, runs the undo that `apply` returned and throws the error again.
 */
export async function optimistic<T>(apply: () => () => void, work: () => Promise<T>): Promise<T> {
  const undo = apply()
  try {
    return await work()
  } catch (e) {
    undo()
    throw e
  }
}

/** The list without one clip. Only that card leaves the screen; the others stay as they are. */
export function withoutClip(list: ClipMeta[], id: string): ClipMeta[] {
  return list.filter((c) => c.id !== id)
}

/** The list with one clip added or replaced, newest first. */
export function withClip(list: ClipMeta[], meta: ClipMeta): ClipMeta[] {
  return [...withoutClip(list, meta.id), meta].sort((a, b) => b.createdAt - a.createdAt)
}
