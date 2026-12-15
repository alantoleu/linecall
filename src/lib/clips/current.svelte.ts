// The clip on the Replay screen, and the kept clips in the Clips tab.
// A new Save replaces the clip on Replay. Only clips the player taps Keep on are stored on the phone.
import type { SavedClip } from '../capture/camera'
import { setup } from '../setup/setup.svelte'
import type { LineId } from '../setup/line'
import { ClipStore, IdbBackend, requestPersist, storageInfo, type Call, type ClipMeta } from './clipStore'

export type { Call }

export interface Clip extends SavedClip {
  createdAt: number
  call: Call
  /** Start time of the marked bounce frame, in seconds, or null */
  bounceTime: number | null
  /** The line picked in Setup when the clip was saved */
  line: LineId | null
  /** The clip's id in Clips once it is kept, or null */
  keptId: string | null
}

export const replay = $state<{ clip: Clip | null }>({ clip: null })

export const library = $state<{ clips: ClipMeta[]; loaded: boolean; usedBytes: number | null; error: string }>({
  clips: [],
  loaded: false,
  usedBytes: null,
  error: '',
})

let store: ClipStore | null = null
function clipStore() {
  store ??= new ClipStore(new IdbBackend())
  return store
}

function setClip(next: Clip) {
  if (replay.clip) URL.revokeObjectURL(replay.clip.url)
  replay.clip = next
}

/** Makes a newly saved clip the one on the Replay screen and frees the old one's memory. */
export function showClip(saved: SavedClip) {
  setClip({ ...saved, createdAt: Date.now(), call: 'none', bounceTime: null, line: setup.line, keptId: null })
}

/** Stores the clip on Replay so it shows in Clips. */
export async function keepClip() {
  const c = replay.clip
  if (!c || c.keptId) return
  const meta = await clipStore().save(
    {
      createdAt: c.createdAt,
      call: c.call,
      bounceTime: c.bounceTime,
      line: c.line,
      bytes: c.bytes,
      durationSeconds: c.durationSeconds,
      frames: c.frames,
      width: c.width,
      height: c.height,
      rotation: c.rotation,
      frameTimes: c.frameTimes,
    },
    c.video,
  )
  c.keptId = meta.id
  void requestPersist().catch(() => false)
  await refreshLibrary()
}

/** Takes the clip on Replay out of Clips. It stays on Replay until the next Save. */
export async function unkeepClip() {
  const c = replay.clip
  if (!c?.keptId) return
  await clipStore().delete(c.keptId)
  c.keptId = null
  await refreshLibrary()
}

/** Saves a changed call or bounce mark for a kept clip. */
export async function syncKept() {
  const c = replay.clip
  if (!c?.keptId) return
  await clipStore().update(c.keptId, { call: c.call, bounceTime: c.bounceTime })
  await refreshLibrary()
}

export async function refreshLibrary() {
  try {
    library.clips = await clipStore().list()
    library.usedBytes = (await storageInfo())?.usedBytes ?? null
    library.error = ''
  } catch (e) {
    library.error = e instanceof Error ? e.message : String(e)
  }
  library.loaded = true
}

/** Puts a kept clip on the Replay screen. Returns false if it is gone. */
export async function openKept(id: string): Promise<boolean> {
  if (replay.clip?.keptId === id) return true
  const got = await clipStore().get(id)
  if (!got) return false
  const { meta, video } = got
  setClip({
    url: URL.createObjectURL(video),
    video,
    muxMs: 0,
    bytes: meta.bytes,
    durationSeconds: meta.durationSeconds,
    frames: meta.frames,
    width: meta.width,
    height: meta.height,
    rotation: meta.rotation,
    frameTimes: meta.frameTimes,
    createdAt: meta.createdAt,
    call: meta.call,
    bounceTime: meta.bounceTime,
    line: meta.line ?? null,
    keptId: meta.id,
  })
  return true
}

export async function getKeptVideo(id: string): Promise<Blob | undefined> {
  return (await clipStore().get(id))?.video
}

export async function deleteKept(id: string) {
  await clipStore().delete(id)
  // A deleted clip is gone everywhere, Replay included.
  if (replay.clip?.keptId === id) {
    URL.revokeObjectURL(replay.clip.url)
    replay.clip = null
  }
  await refreshLibrary()
}
