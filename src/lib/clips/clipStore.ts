// Saves clips on the phone in IndexedDB. Video never leaves the device.
// Details (small) and video files (large) live in separate stores, so the Clips list loads fast.
import type { Rotation } from '../capture/protocol'
import type { LineId } from '../setup/line'

export type Call = 'none' | 'in' | 'out' | 'replay'

/** Everything about a clip except the video file itself. */
export interface ClipMeta {
  id: string
  createdAt: number
  call: Call
  /** Start time of the marked bounce frame, in seconds, or null */
  bounceTime: number | null
  /** The line picked in Setup when the clip was saved. Missing on clips from before Phase 4. */
  line?: LineId | null
  bytes: number
  durationSeconds: number
  frames: number
  width: number
  height: number
  rotation: Rotation
  frameTimes: Float64Array
}

/** The storage the ClipStore runs on. IndexedDB in the app, memory in tests. */
export interface ClipBackend {
  putMeta(meta: ClipMeta): Promise<void>
  putVideo(id: string, video: Blob): Promise<void>
  /** Saves details and video together: both or neither. */
  putClip(meta: ClipMeta, video: Blob): Promise<void>
  getMeta(id: string): Promise<ClipMeta | undefined>
  getVideo(id: string): Promise<Blob | undefined>
  allMeta(): Promise<ClipMeta[]>
  delete(id: string): Promise<void>
}

export function newClipId(now = Date.now()): string {
  const rand = Math.random().toString(36).slice(2, 8)
  return `${now.toString(36)}-${rand}`
}

export class ClipStore {
  constructor(private backend: ClipBackend) {}

  async save(meta: Omit<ClipMeta, 'id'> & { id?: string }, video: Blob): Promise<ClipMeta> {
    const full: ClipMeta = { ...meta, id: meta.id ?? newClipId(meta.createdAt) }
    await this.backend.putClip(full, video)
    return full
  }

  /** Newest first. */
  async list(): Promise<ClipMeta[]> {
    const all = await this.backend.allMeta()
    return all.sort((a, b) => b.createdAt - a.createdAt)
  }

  async get(id: string): Promise<{ meta: ClipMeta; video: Blob } | undefined> {
    const [meta, video] = await Promise.all([this.backend.getMeta(id), this.backend.getVideo(id)])
    if (!meta || !video) return undefined
    return { meta, video }
  }

  /** Changes a saved clip's call or bounce mark. Does nothing if the clip is gone. */
  async update(id: string, change: Partial<Pick<ClipMeta, 'call' | 'bounceTime'>>): Promise<ClipMeta | undefined> {
    const meta = await this.backend.getMeta(id)
    if (!meta) return undefined
    const next = { ...meta, ...change }
    await this.backend.putMeta(next)
    return next
  }

  delete(id: string): Promise<void> {
    return this.backend.delete(id)
  }
}

/** Keeps clips in memory. For tests. */
export class MemoryBackend implements ClipBackend {
  meta = new Map<string, ClipMeta>()
  videos = new Map<string, Blob>()
  async putMeta(m: ClipMeta) { this.meta.set(m.id, structuredClone(m)) }
  async putVideo(id: string, v: Blob) { this.videos.set(id, v) }
  async putClip(m: ClipMeta, v: Blob) { this.meta.set(m.id, structuredClone(m)); this.videos.set(m.id, v) }
  async getMeta(id: string) { const m = this.meta.get(id); return m && structuredClone(m) }
  async getVideo(id: string) { return this.videos.get(id) }
  async allMeta() { return [...this.meta.values()].map((m) => structuredClone(m)) }
  async delete(id: string) { this.meta.delete(id); this.videos.delete(id) }
}

const DB_NAME = 'linecall'
const DB_VERSION = 1
const META = 'clips'
const VIDEO = 'videos'

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'))
  })
}

/** Keeps clips in the browser's IndexedDB. */
export class IdbBackend implements ClipBackend {
  private db: Promise<IDBDatabase>

  constructor(name = DB_NAME) {
    this.db = new Promise((resolve, reject) => {
      const open = indexedDB.open(name, DB_VERSION)
      open.onupgradeneeded = () => {
        const db = open.result
        if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: 'id' })
        if (!db.objectStoreNames.contains(VIDEO)) db.createObjectStore(VIDEO)
      }
      open.onsuccess = () => resolve(open.result)
      open.onerror = () => reject(open.error)
    })
  }

  private async tx(stores: string[], mode: IDBTransactionMode) {
    return (await this.db).transaction(stores, mode)
  }

  async putMeta(m: ClipMeta) {
    const t = await this.tx([META], 'readwrite')
    t.objectStore(META).put(m)
    await done(t)
  }
  async putVideo(id: string, v: Blob) {
    const t = await this.tx([VIDEO], 'readwrite')
    t.objectStore(VIDEO).put(v, id)
    await done(t)
  }
  async putClip(m: ClipMeta, v: Blob) {
    const t = await this.tx([META, VIDEO], 'readwrite')
    t.objectStore(META).put(m)
    t.objectStore(VIDEO).put(v, m.id)
    await done(t)
  }
  async getMeta(id: string) {
    return req<ClipMeta | undefined>((await this.tx([META], 'readonly')).objectStore(META).get(id))
  }
  async getVideo(id: string) {
    return req<Blob | undefined>((await this.tx([VIDEO], 'readonly')).objectStore(VIDEO).get(id))
  }
  async allMeta() {
    return req<ClipMeta[]>((await this.tx([META], 'readonly')).objectStore(META).getAll())
  }
  async delete(id: string) {
    const t = await this.tx([META, VIDEO], 'readwrite')
    t.objectStore(META).delete(id)
    t.objectStore(VIDEO).delete(id)
    await done(t)
  }
}

/** Asks the browser not to clear our clips when space runs low. Safari decides by its own rules. */
export async function requestPersist(): Promise<boolean> {
  if (!navigator.storage?.persist) return false
  if (await navigator.storage.persisted?.()) return true
  return navigator.storage.persist()
}

export interface StorageInfo {
  usedBytes: number
  freeBytes: number
}

export async function storageInfo(): Promise<StorageInfo | null> {
  if (!navigator.storage?.estimate) return null
  const { usage = 0, quota = 0 } = await navigator.storage.estimate()
  return { usedBytes: usage, freeBytes: Math.max(0, quota - usage) }
}

/** "24 MB", "1.2 GB". */
export function formatBytes(bytes: number): string {
  const mb = bytes / 1_000_000
  if (mb < 1000) return `${Math.max(1, Math.round(mb))} MB`
  return `${(mb / 1000).toFixed(1)} GB`
}
