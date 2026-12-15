// A strip of small pictures along the Replay scrubber, so you can spot the rally by sight in a 60 s clip.
// Pictures are decoded with Mediabunny (MPL-2.0), which turns them upright from the clip's rotation.
import { BlobSource, CanvasSink, Input, MP4 } from 'mediabunny'

/**
 * Evenly spread times (seconds) for `count` pictures, each at the middle of its slot and rounded to a whole second.
 * Clips have a keyframe every second from 0, so whole seconds decode fastest.
 */
export function thumbTimes(durationSeconds: number, count: number): number[] {
  if (!(durationSeconds > 0) || count < 1) return []
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    const t = Math.round(((i + 0.5) / count) * durationSeconds)
    out.push(Math.min(Math.max(0, t), Math.max(0, Math.floor(durationSeconds - 0.05))))
  }
  return out
}

/** Pictures for the strip, as data URLs (null where a picture could not be made). */
export async function makeFilmstrip(video: Blob, durationSeconds: number, count: number, height = 72): Promise<(string | null)[]> {
  const input = new Input({ formats: [MP4], source: new BlobSource(video) })
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track) return []
    const sink = new CanvasSink(track, { height, poolSize: 0 })
    const urls: (string | null)[] = []
    for await (const wrapped of sink.canvasesAtTimestamps(thumbTimes(durationSeconds, count))) {
      urls.push(wrapped ? await toUrl(wrapped.canvas) : null)
    }
    return urls
  } finally {
    input.dispose()
  }
}

async function toUrl(canvas: HTMLCanvasElement | OffscreenCanvas): Promise<string> {
  if ('toDataURL' in canvas) return canvas.toDataURL('image/jpeg', 0.7)
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.7 })
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}
