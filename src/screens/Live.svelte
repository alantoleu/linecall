<script lang="ts">
  // Live: the phone on the fence. Keeps the last 20 seconds; one big Save button.
  import { onDestroy } from 'svelte'
  import { Capture, type CameraInfo, type SavedClip } from '../lib/capture/camera'
  import { startBestQuality } from '../lib/capture/quality'
  import type { CaptureStats } from '../lib/capture/protocol'
  import { allowScreenOff, keepScreenOn } from '../lib/device/wakeLock'
  import DebugStats from '../components/DebugStats.svelte'
  // Heroicons (MIT)
  import saveIcon from '../icons/backward-solid.svg?raw'

  const KEEP_SECONDS = 24
  const SAVE_SECONDS = 20
  /** Test numbers show only when the link ends in ?debug */
  const debug = new URLSearchParams(location.search).has('debug')

  let { onsaved, visible = true }: { onsaved: (clip: SavedClip) => void; visible?: boolean } = $props()

  let preview: HTMLVideoElement
  let capture: Capture | null = null

  let recording = $state(false)
  let starting = $state(false)
  let saving = $state(false)
  let leftApp = $state(false)
  let info = $state<CameraInfo | null>(null)
  let stats = $state<CaptureStats | null>(null)
  let clip = $state<SavedClip | null>(null)
  let saveMs = $state(0)
  let error = $state('')
  let saveStartedAt = 0
  /** Camera picture shape (width / height) as shown in the preview, or 0 before the camera starts */
  let aspect = $state(0)

  // Coming back to Live: make sure the preview is playing (Safari may pause video it can't see).
  $effect(() => {
    if (visible && recording && preview?.paused) void preview.play().catch(() => {})
  })

  function onPreviewSize() {
    aspect = preview?.videoWidth && preview.videoHeight ? preview.videoWidth / preview.videoHeight : 0
  }

  const fps = $derived(Math.round(stats?.fps || info?.actualFps || 0))

  function ensureCapture(): Capture {
    capture ??= new Capture({
      onStats: (s) => (stats = s),
      onSaved: (c) => {
        clip = c
        saving = false
        saveMs = performance.now() - saveStartedAt
        onsaved(c) // opens the Replay tab; the Replay screen owns the clip from here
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
    leftApp = false
    starting = true
    try {
      const cap = ensureCapture()
      // Auto quality: 1080p, or 720p if this phone can't open 1080p.
      const { result } = await startBestQuality(async (res) => {
        try {
          return await cap.start(preview, res, KEEP_SECONDS)
        } catch (e) {
          cap.stop()
          throw e
        }
      })
      info = result
      recording = true
      keepScreenOn()
    } catch (e) {
      error = friendlyError(e)
    } finally {
      starting = false
    }
  }

  function friendlyError(e: unknown): string {
    const name = e instanceof Error ? e.name : ''
    if (name === 'NotAllowedError') return 'Camera access is off. Allow the camera for this site in Safari settings, then try again.'
    if (name === 'NotFoundError') return 'No camera found on this device.'
    return `The camera didn't start. ${e instanceof Error ? e.message : String(e)}`
  }

  function stop() {
    capture?.stop()
    recording = false
    aspect = 0
    allowScreenOff()
  }

  function save() {
    if (!capture || saving) return
    saving = true
    saveStartedAt = performance.now()
    capture.save(SAVE_SECONDS, stats?.width ?? 0, stats?.height ?? 0)
  }

  // Leaving the app stops the camera (the browser would anyway). Say so instead of failing quietly.
  function onVisibility() {
    if (document.visibilityState === 'hidden' && recording) {
      stop()
      leftApp = true
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  onDestroy(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    capture?.dispose()
    allowScreenOff()
  })
</script>

<div class="screen" class:debug id="screen-live" role="tabpanel" aria-labelledby="tab-live">
  <div class="video-area">
  <div class="video-frame" class:fill={!aspect} style:--ar={aspect || null}>
    <!-- svelte-ignore a11y_media_has_caption -->
    <video
      bind:this={preview}
      muted
      playsinline
      autoplay
      aria-label="Camera preview"
      onloadedmetadata={onPreviewSize}
      onresize={onPreviewSize}
    ></video>

    {#if recording}
      <p class="status glass" role="status">
        <span class="dot" aria-hidden="true"></span>
        Keeping last {SAVE_SECONDS} s{fps ? ` · ${fps} fps` : ''}
      </p>
    {:else if !starting}
      <div class="hint">
        {#if leftApp}
          <p class="headline">Recording stopped</p>
          <p class="secondary">It stops when you leave the app. Tap Start to record again.</p>
        {:else}
          <p class="headline">Point the phone at the line</p>
          <p class="secondary">Linecall keeps the last {SAVE_SECONDS} seconds. Video never leaves your phone.</p>
        {/if}
      </div>
    {/if}
  </div>
  </div>

  {#if error}<p class="error" role="alert">{error}</p>{/if}

  <div class="actions">
    {#if recording}
      <button type="button" class="save" onclick={save} disabled={saving} aria-label="Save last {SAVE_SECONDS} seconds">
        <span class="icon" aria-hidden="true">{@html saveIcon}</span>
        {saving ? 'Saving…' : `Save last ${SAVE_SECONDS} s`}
      </button>
      <button type="button" class="secondary-btn" onclick={stop}>Stop</button>
    {:else}
      <button type="button" class="save" onclick={start} disabled={starting}>
        {starting ? 'Starting…' : 'Start camera'}
      </button>
    {/if}
  </div>

  {#if debug}<DebugStats {info} {stats} {clip} {saveMs} />{/if}
</div>

<style>
  /* One screen above the tab bar, no scrolling: preview on top, buttons at the bottom within thumb reach. */
  .screen {
    display: flex;
    flex-direction: column;
    height: calc(100dvh - var(--tab-bar-height) - env(safe-area-inset-bottom));
    padding: calc(env(safe-area-inset-top) + var(--space-2)) env(safe-area-inset-right) var(--space-4)
      env(safe-area-inset-left);
    overflow: hidden;
  }

  /* With ?debug the numbers sit below the buttons, so this view may scroll. */
  .screen.debug {
    height: auto;
    min-height: calc(100dvh - var(--tab-bar-height) - env(safe-area-inset-bottom));
    overflow: visible;
  }

  .debug .video-area {
    flex: none;
    height: 50dvh;
  }

  .status {
    position: absolute;
    top: var(--space-3);
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
    padding: var(--space-1) var(--space-3);
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--signal);
    animation: pulse 2s var(--ease) infinite;
  }

  @keyframes pulse {
    50% {
      opacity: 0.35;
    }
  }

  .hint {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    gap: var(--space-2);
    padding: var(--space-6);
    text-align: center;
  }

  .hint p {
    margin: 0;
    max-width: 22em;
  }

  .error {
    margin: var(--space-3) var(--margin) 0;
    color: var(--signal);
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
  }

  .actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin: var(--space-4) var(--margin) 0;
  }

  .save {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-3);
    min-height: 72px;
    border: 0;
    border-radius: var(--radius-lg);
    background: var(--accent);
    color: var(--ink);
    font-size: var(--save-label-size);
    font-weight: 700;
  }

  .secondary-btn {
    min-height: var(--touch-min);
    border: 0;
    border-radius: var(--radius-md);
    background: var(--fill);
    font-weight: 600;
  }

  .icon {
    display: block;
    width: 28px;
    height: 28px;
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  button:active:not(:disabled) {
    opacity: 0.7;
  }

  button:disabled {
    opacity: 0.5;
  }
</style>
