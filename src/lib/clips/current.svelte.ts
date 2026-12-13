// The clip on the Replay screen. Kept in memory only for now: Phase 3 saves clips to IndexedDB.
import type { SavedClip } from '../capture/camera'

export type Call = 'none' | 'in' | 'out' | 'replay'

export interface Clip extends SavedClip {
  createdAt: number
  call: Call
  /** Start time of the marked bounce frame, in seconds, or null */
  bounceTime: number | null
}

export const replay = $state<{ clip: Clip | null }>({ clip: null })

/** Makes a newly saved clip the one on the Replay screen and frees the old one's memory. */
export function showClip(saved: SavedClip) {
  if (replay.clip) URL.revokeObjectURL(replay.clip.url)
  replay.clip = { ...saved, createdAt: Date.now(), call: 'none', bounceTime: null }
}
