<script lang="ts">
  // Phase 1 camera GO/NO-GO test screen. Plain on purpose: it measures, it doesn't need to look good.
  import { onDestroy } from 'svelte'
  import { Capture, RESOLUTIONS, type CameraInfo, type SavedClip } from '../lib/capture/camera'
  import type { CaptureStats } from '../lib/capture/protocol'
  import { allowScreenOff, keepScreenOn } from '../lib/device/wakeLock'

  const KEEP_SECONDS = 24
  const SAVE_SECONDS = 20
  const SPEEDS = [1, 0.5, 0.25]

  let preview: HTMLVideoElement
  let player = $state<HTMLVideoElement>()
  let capture: Capture | null = null

  let resIndex = $state(0)
  let recording = $state(false)
  let starting = $state(false)
  let saving = $state(false)
  let paused = $state(false)
  let info = $state<CameraInfo | null>(null)
  let stats = $state<CaptureStats | null>(null)
  let clip = $state<SavedClip | null>(null)
  let saveMs = $state(0)
  let speed = $state(0.25)
  let error = $state('')
  let saveStartedAt = 0

  function ensureCapture(): Capture {
    capture ??= new Capture({
      onStats: (s) => (stats = s),
      onSaved: (c) => {
        if (clip) URL.revokeObjectURL(clip.url)
        clip = c
        saving = false
        saveMs = performance.now() - saveStartedAt
      },
      onError: (m) => {
        error = m
        saving = false
      },
    })
    return capture
  }

  async function start() {
    error = ''
    paused = false
    starting = true
    try {
      info = await ensureCapture().start(preview, RESOLUTIONS[resIndex], KEEP_SECONDS)
      recording = true
      keepScreenOn()
    } catch (e) {
      error = e instanceof Error ? `${e.name}: ${e.message}` : String(e)
      capture?.stop()
    } finally {
      starting = false
    }
  }

  function stop() {
    capture?.stop()
    recording = false
    allowScreenOff()
  }

  function save() {
    if (!capture || saving) return
    saving = true
    saveStartedAt = performance.now()
    capture.save(SAVE_SECONDS, stats?.width ?? 0, stats?.height ?? 0)
  }

  function setSpeed(s: number) {
    speed = s
    if (player) {
      player.defaultPlaybackRate = s
      player.playbackRate = s
    }
  }

  // Leaving the app stops the camera (the browser would anyway). Say so instead of failing quietly.
  function onVisibility() {
    if (document.visibilityState === 'hidden' && recording) {
      stop()
      paused = true
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  onDestroy(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    capture?.dispose()
    allowScreenOff()
    if (clip) URL.revokeObjectURL(clip.url)
  })

  const fmt = (n: number, d = 1) => n.toFixed(d)
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const mb = (b: number) => `${(b / 1e6).toFixed(1)} MB`

  // Live GO checks (from docs/TASKS.md). Heat and smooth playback are judged by Alan.
  const goChecks = $derived(
    stats
      ? [
          { label: '10 minutes recorded', pass: stats.elapsedSeconds >= 600, value: mmss(stats.elapsedSeconds) },
          {
            label: 'Lowest fps ≥ 55',
            pass: stats.minFps >= 55,
            value: stats.minFps < 0 ? 'measuring…' : String(stats.minFps),
          },
          { label: 'Size ≥ 720p', pass: Math.min(stats.width, stats.height) >= 720, value: `${stats.width}×${stats.height}` },
          { label: 'Dropped < 1%', pass: stats.dropPercent < 1, value: `${fmt(stats.dropPercent, 2)}%` },
        ]
      : [],
  )
</script>

<div class="screen" id="screen" role="tabpanel" aria-labelledby="tab-live">
  <h1 class="title">Camera test</h1>

  <div class="preview">
    <!-- svelte-ignore a11y_media_has_caption -->
    <video bind:this={preview} muted playsinline autoplay aria-label="Live camera preview"></video>
    {#if recording}<span class="rec" aria-label="Recording">● REC</span>{/if}
  </div>

  <div class="row" role="radiogroup" aria-label="Resolution">
    {#each RESOLUTIONS as r, i (r.label)}
      <button
        type="button"
        role="radio"
        aria-checked={resIndex === i}
        class="seg"
        class:on={resIndex === i}
        disabled={recording || starting}
        onclick={() => (resIndex = i)}>{r.label}</button
      >
    {/each}
  </div>

  <div class="row">
    {#if recording}
      <button type="button" class="btn" onclick={stop}>Stop</button>
      <button type="button" class="btn primary" onclick={save} disabled={saving}>
        {saving ? 'Saving…' : `Save last ${SAVE_SECONDS} s`}
      </button>
    {:else}
      <button type="button" class="btn primary" onclick={start} disabled={starting}>
        {starting ? 'Starting…' : 'Start camera'}
      </button>
    {/if}
  </div>

  {#if paused}<p class="note">Recording paused because the app left the screen. Tap Start camera to resume.</p>{/if}
  {#if error}<p class="note err" role="alert">{error}</p>{/if}

  {#if goChecks.length}
    <ul class="checks" aria-label="GO checks">
      {#each goChecks as c (c.label)}
        <li><span class={c.pass ? 'pass' : 'wait'}>{c.pass ? '✓' : '○'}</span> {c.label}: <b>{c.value}</b></li>
      {/each}
    </ul>
  {/if}

  <dl class="stats">
    {#if info}
      <dt>Asked for</dt><dd>{info.requested}</dd>
      <dt>Camera says</dt><dd>{info.actualWidth}×{info.actualHeight} @ {fmt(info.actualFps)} fps</dd>
      <dt>Frame source</dt><dd>{info.frameSource}</dd>
    {/if}
    {#if stats}
      <dt>Measured fps</dt><dd>{stats.fps} now · {fmt(stats.averageFps)} avg · {stats.minFps < 0 ? '–' : stats.minFps} lowest</dd>
      <dt>Encoded size</dt><dd>{stats.width}×{stats.height}</dd>
      <dt>Codec</dt><dd>{stats.codec || '–'} · {fmt(stats.bitrate / 1e6)} Mbps</dd>
      <dt>Frames in</dt><dd>{stats.framesIn}</dd>
      <dt>Frames encoded</dt><dd>{stats.framesEncoded}</dd>
      <dt>Missing (camera)</dt><dd>{stats.framesMissing}</dd>
      <dt>Skipped (encoder)</dt><dd>{stats.framesSkipped}</dd>
      <dt>Dropped total</dt><dd>{fmt(stats.dropPercent, 2)}%</dd>
      <dt>Encoder queue</dt><dd>{stats.encodeQueue} now · {stats.maxEncodeQueue} max</dd>
      <dt>Buffer</dt><dd>{fmt(stats.bufferSeconds)} s · {mb(stats.bufferBytes)}</dd>
      <dt>Recording time</dt><dd>{mmss(stats.elapsedSeconds)}</dd>
    {/if}
  </dl>

  {#if clip}
    <h2 class="title2">Saved clip</h2>
    <!-- svelte-ignore a11y_media_has_caption -->
    <video
      bind:this={player}
      class="player"
      src={clip.url}
      controls
      playsinline
      muted
      loop
      autoplay
      aria-label="Saved clip"
      onloadedmetadata={() => setSpeed(speed)}
    ></video>
    <div class="row" role="radiogroup" aria-label="Playback speed">
      {#each SPEEDS as s (s)}
        <button type="button" role="radio" aria-checked={speed === s} class="seg" class:on={speed === s} onclick={() => setSpeed(s)}
          >{s}x</button
        >
      {/each}
    </div>
    <dl class="stats">
      <dt>Length</dt><dd>{fmt(clip.durationSeconds)} s · {clip.frames} frames</dd>
      <dt>Size</dt><dd>{clip.width}×{clip.height} · {mb(clip.bytes)} · turned {clip.rotation}°</dd>
      <dt>Save time</dt><dd>{fmt(saveMs / 1000, 2)} s (MP4 build {fmt(clip.muxMs / 1000, 2)} s)</dd>
    </dl>
  {/if}
</div>

<style>
  .screen {
    padding: calc(env(safe-area-inset-top) + var(--space-4)) calc(env(safe-area-inset-right) + var(--margin)) var(--space-8)
      calc(env(safe-area-inset-left) + var(--margin));
  }

  .title {
    font-size: var(--title1-size);
    line-height: var(--title1-leading);
    margin: 0 0 var(--space-3);
  }

  .title2 {
    font-size: var(--title3-size);
    margin: var(--space-6) 0 var(--space-2);
  }

  .preview {
    position: relative;
    background: var(--surface-1);
    border-radius: var(--radius-md);
    overflow: hidden;
    aspect-ratio: 16 / 9;
  }

  video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .player {
    border-radius: var(--radius-md);
    background: var(--surface-1);
  }

  .rec {
    position: absolute;
    top: var(--space-2);
    left: var(--space-2);
    color: var(--signal);
    font-size: var(--footnote-size);
    font-weight: 700;
  }

  .row {
    display: flex;
    gap: var(--space-2);
    margin-top: var(--space-3);
  }

  .btn,
  .seg {
    flex: 1;
    min-height: var(--touch-min);
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--fill);
    font-weight: 600;
  }

  .btn.primary,
  .seg.on {
    background: var(--accent);
    color: var(--ink);
  }

  button:disabled {
    opacity: 0.5;
  }

  .note {
    margin: var(--space-3) 0 0;
    font-size: var(--subhead-size);
  }

  .err {
    color: var(--signal);
  }

  .checks {
    list-style: none;
    padding: var(--space-3);
    margin: var(--space-4) 0 0;
    background: var(--surface-1);
    border-radius: var(--radius-md);
    font-size: var(--subhead-size);
    line-height: 1.6;
  }

  .pass {
    color: var(--accent);
  }

  .wait {
    color: var(--label-secondary);
  }

  .stats {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--space-1) var(--space-3);
    margin: var(--space-4) 0 0;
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
