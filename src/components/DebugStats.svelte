<script lang="ts">
  // Test numbers from Phase 1. Hidden from players: shown only when the link ends in ?debug
  import type { CameraInfo, SavedClip } from '../lib/capture/camera'
  import type { CaptureStats } from '../lib/capture/protocol'

  let {
    info,
    stats,
    clip,
    saveMs,
    preview,
  }: {
    info: CameraInfo | null
    stats: CaptureStats | null
    clip: SavedClip | null
    saveMs: number
    preview?: HTMLVideoElement
  } = $props()

  // Preview size, to debug the iPhone "small preview" problem. Refreshed with every stats update.
  const previewSize = $derived.by(() => {
    void stats
    if (!preview) return '–'
    return `video ${preview.videoWidth}×${preview.videoHeight} · box ${preview.clientWidth}×${preview.clientHeight}`
  })

  const fmt = (n: number, d = 1) => n.toFixed(d)
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const mb = (b: number) => `${(b / 1e6).toFixed(1)} MB`
</script>

<section class="debug" aria-label="Debug numbers">
  <h2>Debug</h2>
  <dl>
    {#if info}
      <dt>Asked for</dt><dd>{info.requested}</dd>
      <dt>Camera says</dt><dd>{info.actualWidth}×{info.actualHeight} @ {fmt(info.actualFps)} fps</dd>
      <dt>Frame source</dt><dd>{info.frameSource}</dd>
    {/if}
    {#if stats}
      <dt>Measured fps</dt><dd>{stats.fps} now · {fmt(stats.averageFps)} avg · {stats.minFps < 0 ? '–' : stats.minFps} lowest</dd>
      <dt>Encoded size</dt><dd>{stats.width}×{stats.height}</dd>
      <dt>Codec</dt><dd>{stats.codec || '–'} · {fmt(stats.bitrate / 1e6)} Mbps</dd>
      <dt>Frames in / encoded</dt><dd>{stats.framesIn} / {stats.framesEncoded}</dd>
      <dt>Missing / skipped</dt><dd>{stats.framesMissing} / {stats.framesSkipped}</dd>
      <dt>Dropped total</dt><dd>{fmt(stats.dropPercent, 2)}%</dd>
      <dt>Encoder queue</dt><dd>{stats.encodeQueue} now · {stats.maxEncodeQueue} max</dd>
      <dt>Buffer</dt><dd>{fmt(stats.bufferSeconds)} s · {mb(stats.bufferBytes)}</dd>
      <dt>Preview</dt><dd>{previewSize}</dd>
      <dt>Recording time</dt><dd>{mmss(stats.elapsedSeconds)}</dd>
    {/if}
    {#if clip}
      <dt>Last clip</dt><dd>{fmt(clip.durationSeconds)} s · {clip.frames} frames · {mb(clip.bytes)} · turned {clip.rotation}°</dd>
      <dt>Save time</dt><dd>{fmt(saveMs / 1000, 2)} s (MP4 {fmt(clip.muxMs / 1000, 2)} s)</dd>
    {/if}
  </dl>
</section>

<style>
  .debug {
    margin: var(--gap-section) var(--margin) 0;
    padding: var(--gap-group);
    background: var(--surface-1);
    border-radius: var(--radius-md);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--footnote-size);
    color: var(--label-secondary);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  dl {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    font-size: var(--footnote-size);
    font-variant-numeric: tabular-nums;
  }

  dt {
    color: var(--label-secondary);
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
</style>
