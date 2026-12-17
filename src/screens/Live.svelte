<script lang="ts">
  // Live: the phone on the fence. Shows the camera as soon as it opens (like the Camera app),
  // then Start keeps the last 60 seconds and one big button saves them.
  import { onDestroy, tick, untrack } from 'svelte'
  import { Capture, type CameraInfo, type SavedClip } from '../lib/capture/camera'
  import { qualityOrder, rememberLowerQuality, shouldLowerQuality, startBestQuality } from '../lib/capture/quality'
  import { HealthMonitor } from '../lib/capture/health'
  import { isSaveKey } from '../lib/device/remoteKeys'
  import type { CaptureStats } from '../lib/capture/protocol'
  import { allowScreenOff, keepScreenOn } from '../lib/device/wakeLock'
  import DebugStats from '../components/DebugStats.svelte'
  import { setup } from '../lib/setup/setup.svelte'
  import { lineLabel } from '../lib/setup/line'
  import SetupSheet from '../components/SetupSheet.svelte'
  import chevronDown from '../icons/chevron-down-mini.svg?raw'
  // Heroicons (MIT)
  import saveIcon from '../icons/backward-solid.svg?raw'
  import savedIcon from '../icons/check-circle-solid.svg?raw'
  import pauseIcon from '../icons/pause-solid.svg?raw'
  import resumeIcon from '../icons/play-solid.svg?raw'

  const KEEP_SECONDS = 64
  const SAVE_SECONDS = 60
  /** Test numbers show only when the link ends in ?debug */
  const debug = new URLSearchParams(location.search).has('debug')

  let { onsaved, visible = true }: { onsaved: (clip: SavedClip) => void; visible?: boolean } = $props()

  let preview = $state<HTMLVideoElement>()
  /** Changing this throws away the preview <video> and makes a new one. */
  let previewKey = $state(0)
  /**
   * A new preview stays hidden until it draws at its real size. iPhone Safari first paints a camera
   * preview small (before it knows the video's size) and then snaps it to fill the box (Alan, Dec 12).
   */
  let previewReady = $state(false)

  let settleTimer = 0

  /** Swaps in a new, hidden preview <video>. Shows it anyway after 2 s, in case it never settles. */
  function newPreview() {
    previewReady = false
    clearTimeout(settleTimer)
    previewKey++
    const key = previewKey
    setTimeout(() => key === previewKey && (previewReady = true), 2000)
  }

  /**
   * Waits until the preview stops changing size (0.5 s with no change). The camera can start small and switch to its
   * real size (and turn upright) a moment after it starts playing; each change resets the wait.
   */
  function settlePreview() {
    if (previewReady) return
    clearTimeout(settleTimer)
    settleTimer = window.setTimeout(() => {
      const v = preview
      if (!v?.videoWidth) return settlePreview()
      // Nudge the layout so Safari redraws the camera layer at the box size before we show it.
      v.style.width = 'calc(100% - 1px)'
      void v.offsetWidth
      v.style.width = ''
      requestAnimationFrame(() => requestAnimationFrame(() => (previewReady = true)))
    }, 500)
  }
  let capture: Capture | null = null

  let cameraOn = $state(false)
  let opening = $state(false)
  let recording = $state(false)
  let starting = $state(false)
  let saving = $state(false)
  let leftApp = $state(false)
  /**
   * Paused: not recording, but the last 20 s are still kept, so Save still works (Alan, Dec 12).
   * Pause, locking the phone and switching apps all pause. Resume starts afresh.
   */
  let paused = $state(false)
  /** Watches the frame rate while recording; see lib/capture/health.ts. */
  let health: HealthMonitor | null = null
  let struggling = $state(false)
  let info = $state<CameraInfo | null>(null)
  let stats = $state<CaptureStats | null>(null)
  let clip = $state<SavedClip | null>(null)
  let saveMs = $state(0)
  let error = $state('')
  let saveStartedAt = 0
  /** Setup is a sheet over Live. It opens by itself until a line has been picked. */
  let setupOpen = $state(setup.line === null)

  const at720 = $derived(!!info && Math.min(info.actualWidth, info.actualHeight) <= 720)
  const fps = $derived(Math.round(stats?.fps || info?.actualFps || 0))

  // Coming back to Live: rebuild the preview. iPhone Safari can draw a camera preview
  // too small after it was off screen (Alan's screenshots, Dec 12), and may pause it.
  // Not recording: the camera is on only while Live is on screen, to save battery.
  $effect(() => {
    const shown = visible // only re-run when Live is shown or hidden
    untrack(() => {
      if (shown && cameraOn && capture?.canSwapPreview) void freshPreview()
      else if (shown && !cameraOn && !opening && !error) void openCamera()
      else if (!shown && cameraOn && !recording) closeCamera()
    })
  })

  async function freshPreview() {
    newPreview()
    await tick() // the new <video> is in the page now
    if (preview) capture?.attachPreview(preview)
  }

  function ensureCapture(): Capture {
    capture ??= new Capture({
      onStats: (s) => {
        stats = s
        if (!recording || !health) return
        health.add({ t: s.elapsedSeconds, fps: s.fps, skippedTotal: s.framesSkipped })
        if (health.struggling && !struggling) {
          struggling = true
          // The next camera start opens at 720p (for a few hours). Never switch mid-recording: that would throw away the kept video.
          rememberLowerQuality()
        }
      },
      onSaved: (c) => {
        clip = c
        saving = false
        saveMs = performance.now() - saveStartedAt
        onsaved(c) // opens the Replay tab; the Replay screen owns the clip from here
      },
      onError: (m) => {
        // A failed Save takes back the "Saved" it showed, and says so.
        error = saving ? `Could not save. ${m}` : m
        saving = false
      },
    })
    return capture
  }

  async function openCamera() {
    error = ''
    opening = true
    try {
      const cap = ensureCapture()
      newPreview() // a fresh <video> every time the camera opens
      await tick()
      // Auto quality: 1080p, or 720p if this phone can't open 1080p or recording struggled recently.
      const { result } = await startBestQuality(async (res) => {
        try {
          return await cap.openCamera(preview!, res)
        } catch (e) {
          cap.stop()
          throw e
        }
      }, qualityOrder(shouldLowerQuality()))
      info = { ...result, frameSource: info?.frameSource ?? 'track processor (worker)' }
      cameraOn = true
      // The person may have left Live while the camera was opening.
      if (!visible && !recording) closeCamera()
    } catch (e) {
      error = friendlyError(e)
    } finally {
      opening = false
    }
  }

  function closeCamera() {
    if (recording) pause()
    capture?.stop()
    cameraOn = false
    recording = false
    allowScreenOff()
  }

  async function start() {
    if (!capture || !cameraOn) return
    error = ''
    leftApp = false
    starting = true
    paused = false
    try {
      // Recording struggled earlier: reopen the camera at 720p before starting again.
      if (info && Math.min(info.actualWidth, info.actualHeight) > 720 && shouldLowerQuality()) {
        closeCamera()
        await openCamera()
        if (!capture || !cameraOn) return
      }
      health = new HealthMonitor(Math.round(info?.actualFps || 60))
      struggling = false
      const frameSource = await capture.startRecording(KEEP_SECONDS)
      if (info) info = { ...info, frameSource }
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

  /**
   * Stops recording but keeps what was recorded: the worker holds its buffer until the next start.
   * The preview stays on so you can still aim. Stats stay too: Save needs the frame size to turn the clip upright.
   */
  function pause() {
    capture?.stopRecording(stats?.width ?? 0, stats?.height ?? 0)
    recording = false
    paused = (stats?.bufferSeconds ?? 0) > 0.5
    allowScreenOff()
  }

  /** Throws the paused video away and goes back to "Not recording". */
  function discard() {
    capture?.discard()
    paused = false
    leftApp = false
  }

  function save() {
    if (!capture || saving) return
    error = ''
    saving = true // shows "Saved" now; see the Save button
    saveStartedAt = performance.now()
    capture.save(SAVE_SECONDS, stats?.width ?? 0, stats?.height ?? 0)
  }

  // Leaving the app turns the camera off (the browser would anyway). Say so instead of failing quietly.
  // Coming back turns the preview on again, but recording waits for Start.
  function onVisibility() {
    if (document.visibilityState === 'hidden') {
      if (recording) leftApp = true
      if (cameraOn) closeCamera()
    } else if (visible && !cameraOn && !opening) {
      error = ''
      void openCamera()
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  // A Bluetooth page-turner remote (or a keyboard) saves, like tapping Save. Only on Live, with something to save.
  function onKey(e: KeyboardEvent) {
    // Someone using a keyboard (a control shows its focus ring) keeps Enter, Space and the arrows for that control.
    const el = document.activeElement
    const keyboardFocus = !!el && el !== document.body && el.matches(':focus-visible')
    if (e.defaultPrevented || !visible || setupOpen || !(recording || paused) || !isSaveKey(e, keyboardFocus)) return
    e.preventDefault()
    // A focused button (Pause) would also react to Space or Enter when the key comes back up.
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    save()
  }
  window.addEventListener('keydown', onKey)

  onDestroy(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('keydown', onKey)
    capture?.dispose()
    allowScreenOff()
  })
</script>

<div class="screen" class:debug id="screen-live" role="tabpanel" aria-labelledby="tab-live">
  <h1 class="visually-hidden">Live</h1>
  <div class="video-area">
  <div class="video-frame">
    {#key previewKey}
    <!-- svelte-ignore a11y_media_has_caption -->
    <video
      bind:this={preview}
      muted
      playsinline
      autoplay
      aria-label="Camera preview"
      class:ready={previewReady}
      onplaying={settlePreview}
      onresize={settlePreview}
    ></video>
    {/key}

    <!--
      The pills and the guide wait for the camera picture and fade in with it, so the box, the pills and the picture
      show up together instead of one after another (Alan, Dec 17).
    -->
    <div class="overlay" class:ready={previewReady || !cameraOn}>
    {#if recording}
      <div class="pills">
        <!-- The frame rate changes every second: kept out of what a screen reader announces. -->
        <p class="pill glass status" role="status">
          <span class="dot" aria-hidden="true"></span>
          <span><span class="visually-hidden">Recording. </span>Keeping last {SAVE_SECONDS} s<span aria-hidden="true"
              >{fps ? ` · ${fps} fps` : ''}</span
            ></span>
        </p>
      </div>
      {#if struggling}
        <p class="health glass" role="status">
          <strong>Frames are dropping.</strong> Shade the phone from the sun, or let it cool.{at720
            ? ''
            : ' Pause, then Resume, to switch to 720p.'}
        </p>
      {/if}
    {:else if cameraOn}
      <!-- Framing guide: put the court line on it. Hidden while recording, so nothing covers the view. -->
      <div class="guide" aria-hidden="true"></div>
      <div class="pills">
        <p class="pill glass status" role="status">
          {leftApp ? 'Paused when you left the app' : paused ? `Paused · last ${SAVE_SECONDS} s kept` : 'Not recording'}
        </p>
        <button type="button" class="pill glass line-btn" aria-label="Line: {lineLabel(setup.line) || 'not set'}. Open setup." onclick={() => (setupOpen = true)}>
          {lineLabel(setup.line) || 'Set up'}<span class="chev" aria-hidden="true">{@html chevronDown}</span>
        </button>
      </div>
      <p class="guide-tip pill glass">Put the {lineLabel(setup.line).toLowerCase() || 'court line'} on the guide</p>
    {:else if !opening}
      <div class="hint">
        <p class="headline">Point the phone at the line</p>
        <p class="secondary">Linecall keeps the last {SAVE_SECONDS} seconds. Video never leaves your phone.</p>
      </div>
    {/if}
    </div>
  </div>
  </div>

  <div class="actions">
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    {#if recording || paused}
      <!--
        Optimistic: "Saved" shows the moment you tap. The 60 s are taken from the buffer right away;
        only turning them into an MP4 is still running. If that fails, the button goes back and the error shows above.
        Not disabled while saving, so it doesn't dim; a second tap does nothing.
      -->
      <button
        type="button"
        class="save"
        onclick={save}
        aria-disabled={saving}
        aria-label={saving ? 'Saved. Opening replay' : `Save last ${SAVE_SECONDS} seconds`}
      >
        <span class="icon" aria-hidden="true">{@html saving ? savedIcon : saveIcon}</span>
        {saving ? 'Saved' : `Save last ${SAVE_SECONDS} s`}
      </button>
      {#if recording}
        <button type="button" class="secondary-btn" onclick={pause}>
          <span class="icon sm" aria-hidden="true">{@html pauseIcon}</span>Pause
        </button>
      {:else if cameraOn}
        <button type="button" class="secondary-btn" onclick={start} disabled={starting}>
          <span class="icon sm" aria-hidden="true">{@html resumeIcon}</span>{starting ? 'Starting…' : 'Resume recording'}
        </button>
      {:else}
        <button type="button" class="secondary-btn" onclick={openCamera} disabled={opening}>
          {opening ? 'Opening camera…' : 'Turn on camera'}
        </button>
      {/if}
      {#if paused}
        <button type="button" class="text-btn" onclick={discard} disabled={saving}>Discard last {SAVE_SECONDS} s</button>
      {/if}
    {:else if cameraOn}
      <button type="button" class="save" onclick={start} disabled={starting}>
        {starting ? 'Starting…' : 'Start recording'}
      </button>
    {:else}
      <button type="button" class="save" onclick={openCamera} disabled={opening}>
        {opening ? 'Opening camera…' : 'Turn on camera'}
      </button>
    {/if}
  </div>

  <SetupSheet open={setupOpen && visible} onclose={() => (setupOpen = false)} />

  {#if debug}<DebugStats {info} {stats} {clip} {saveMs} {preview} />{/if}
</div>

<style>
  /* One screen above the tab bar, no scrolling: preview on top, buttons at the bottom within thumb reach. */
  .screen {
    display: flex;
    flex-direction: column;
    height: calc(100dvh - var(--tab-bar-height) - env(safe-area-inset-bottom));
    padding: calc(env(safe-area-inset-top) + var(--top-bar-height) + var(--gap-group)) env(safe-area-inset-right) var(--gap-group)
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

  /* Live fills the whole box (Alan, Dec 12). The edges are cropped on screen only: the clip keeps the full frame. */
  .video-frame video {
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.15s var(--ease);
  }

  .video-frame video.ready {
    opacity: 1;
  }

  .overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s var(--ease);
  }

  .overlay.ready {
    opacity: 1;
    visibility: visible;
  }

  /* A thin dashed Paper line down the middle (DESIGN.md: framing guide). */
  .guide {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 2px;
    margin-left: -1px;
    background: repeating-linear-gradient(to bottom, var(--paper) 0 12px, transparent 12px 20px);
    opacity: 0.8;
    pointer-events: none;
  }

  /* Health tip: a glass box at the bottom of the video, wrapping onto more lines if needed. */
  .health {
    position: absolute;
    left: var(--gap-related);
    right: var(--gap-related);
    bottom: var(--gap-related);
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
  }

  /* Large text: the tip and the status pills wrap onto more lines instead of running off the video. */
  .guide-tip {
    position: absolute;
    bottom: var(--gap-related);
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: calc(100% - 2 * var(--gap-related));
    margin: 0;
    white-space: normal;
    text-align: center;
    pointer-events: none;
  }

  .status,
  .guide-tip {
    padding-block: var(--space-1);
  }

  .status {
    max-width: 100%;
    white-space: normal;
  }

  .line-btn {
    color: var(--paper);
    font-family: inherit;
  }

  .chev {
    display: block;
    width: 16px;
    height: 16px;
    margin-right: -4px;
  }

  .chev :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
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
    margin: 0;
    color: var(--signal);
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
  }

  .actions {
    display: flex;
    flex-direction: column;
    gap: var(--gap-rows);
    margin: var(--gap-group) var(--margin) 0;
  }

  .save {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 50px;
    border: 0;
    border-radius: var(--radius-md);
    background: var(--accent);
    color: var(--ink);
    font-weight: 700;
  }

  .secondary-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 50px;
    border: 0;
    border-radius: var(--radius-md);
    background: var(--fill);
    font-weight: 600;
  }

  /* Phone sideways: video at full height on the left, buttons in a column on the right within thumb reach. */
  @media (orientation: landscape) and (max-height: 540px) {
    .screen {
      flex-direction: row;
      gap: var(--gap-rows);
      padding-bottom: var(--gap-rows);
    }

    .screen > :global(.video-area) {
      padding-right: 0;
    }

    .actions {
      width: min(240px, 34vw);
      justify-content: center;
      margin: 0 var(--space-2) 0 0;
    }
  }

  .icon {
    display: block;
    width: 22px;
    height: 22px;
  }

  /* Quiet third choice while paused, so it is never hit by mistake instead of Save. */
  .text-btn {
    min-height: 44px;
    margin-top: calc(var(--space-1) * -1);
    border: 0;
    background: transparent;
    color: var(--label-secondary);
    font-size: var(--subhead-size);
    font-weight: 600;
  }

  .icon.sm {
    width: 18px;
    height: 18px;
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
