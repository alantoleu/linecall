// Shares a clip with the phone's share sheet. On iPhone, "Save Video" puts it in Photos.
// If the browser can't share files, the clip downloads instead.

/** "linecall-2026-12-12-1904.mp4", in the phone's local time. */
export function clipFileName(createdAt: number): string {
  const d = new Date(createdAt)
  const p = (n: number) => String(n).padStart(2, '0')
  return `linecall-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.mp4`
}

export type ShareResult = 'shared' | 'cancelled' | 'downloaded'

export async function shareClip(video: Blob, createdAt: number): Promise<ShareResult> {
  const file = new File([video], clipFileName(createdAt), { type: 'video/mp4' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (e) {
      // The user closed the share sheet. Not an error.
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
      throw e
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}
