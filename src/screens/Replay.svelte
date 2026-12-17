<script lang="ts">
  // Replay: slow motion, exact frame steps, pinch zoom, bounce mark and the call.
  import { onDestroy, untrack } from 'svelte'
  import { keepClip, replay, syncKept, unkeepClip, type Call } from '../lib/clips/current.svelte'
  import { shareClip } from '../lib/clips/share'
  import { clampFrame, frameAt, jumpFrame, seekTime } from '../lib/replay/frames'
  import { makeFilmstrip } from '../lib/replay/filmstrip'
  import { clampView, containRect, distance, fillScale, fillView, midpoint, pan, pinch, RESET, zoomAt, type Point, type View } from '../lib/replay/zoom'
  // Heroicons (MIT)
  import playIcon from '../icons/play-solid.svg?raw'
  import pauseIcon from '../icons/pause-solid.svg?raw'
  import backIcon from '../icons/chevron-left.svg?raw'
  import forwardIcon from '../icons/chevron-right.svg?raw'
  import zoomIcon from '../icons/magnifying-glass-plus.svg?raw'
  import pinIcon from '../icons/map-pin.svg?raw'
  import pinSolidIcon from '../icons/map-pin-solid.svg?raw'
  import inIcon from '../icons/check-circle.svg?raw'
  import inSolidIcon from '../icons/check-circle-solid.svg?raw'
  import outIcon from '../icons/x-circle.svg?raw'
  import outSolidIcon from '../icons/x-circle-solid.svg?raw'
  import replayIcon from '../icons/arrow-uturn-left.svg?raw'
  import keepIcon from '../icons/bookmark.svg?raw'
  import keptIcon from '../icons/bookmark-solid.svg?raw'
  import shareIcon from '../icons/arrow-up-on-square.svg?raw'
  import emptyIcon from '../icons/play-circle.svg?raw'
  import EmptyState from '../components/EmptyState.svelte'

  let { onback, visible = true }: { onback: () => void; visible?: boolean } = $props()

  const SPEEDS = [0.25, 0.5, 1]
  /** The bounce usually happens a few seconds before Save, so playback starts here (seconds before the end). */
  const START_BEFORE_END = 5

  const clip = $derived(replay.clip)
  const times = $derived(clip?.frameTimes ?? new Float64Array())
  const lastFrame = $derived(Math.max(0, times.length - 1))
  let video = $state<HTMLVideoElement>()
  let stage = $state<HTMLDivElement>()
  let width = $state(0)
  let height = $state(0)
  let paused = $state(true)
  let speed = $state(0.25)
  let frame = $state(0)
  let view = $state<View>(RESET)
  /**
   * The picture's size as shown, to know where it sits in the letterboxed box.
   * Taken from the clip (frame size, turned by its rotation), not from the <video>:
   * Safari may report the size before rotation, which let a drag go past the picture's edge.
   */
  const shownW = $derived(clip ? (clip.rotation % 180 ? clip.height : clip.width) : 0)
  const shownH = $derived(clip ? (clip.rotation % 180 ? clip.width : clip.height) : 0)
  const content = $derived(containRect(width, height, shownW, shownH))
  const fill = $derived(fillScale(width, height, content))
  const filled = $derived(fill > 1.01 && Math.abs(view.scale - fill) < 0.01)

  const bounceFrame = $derived(clip?.bounceTime == null ? null : frameAt(times, clip.bounceTime))
  const onMark = $derived(bounceFrame !== null && bounceFrame === frame)

  // ---------- playback ----------

  function setSpeed(s: number) {
    speed = s
    if (video) {
      video.defaultPlaybackRate = s
      video.playbackRate = s
    }
  }

  function nextSpeed() {
    setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])
  }

  function onLoaded() {
    if (!video || !clip) return
    setSpeed(speed)
    video.currentTime = Math.max(0, clip.durationSeconds - START_BEFORE_END)
    void video.play().catch(() => {}) // muted inline video may autoplay; if not, the play button works
    watchFrames()
  }

  function togglePlay() {
    if (!video) return
    if (video.paused) void video.play().catch(() => {})
    else video.pause()
  }

  /** Shows frame i exactly: pauses, then seeks to the middle of that frame. */
  function showFrame(i: number) {
    if (!video || !clip) return
    video.pause()
    frame = clampFrame(times, i)
    video.currentTime = seekTime(times, frame, clip.durationSeconds)
  }

  const step = (delta: number) => showFrame(frame + delta)

  /** Jump 5 s back or forward: a 60 s clip is too long to find the rally one frame at a time. */
  const JUMP_SECONDS = 5
  const jump = (seconds: number) => showFrame(jumpFrame(times, frame, seconds))

  // ---------- filmstrip ----------

  const STRIP_COUNT = 10
  let strip = $state<(string | null)[]>([])
  $effect(() => {
    const c = clip
    strip = []
    if (!c) return
    let current = true
    // Made after the clip starts playing, so it never slows the replay opening.
    makeFilmstrip(c.video, c.durationSeconds, STRIP_COUNT)
      .then((urls) => current && (strip = urls))
      .catch(() => current && (strip = Array(STRIP_COUNT).fill(null))) // no strip: the scrubber still works; the pulse stops
    return () => (current = false)
  })

  // The box changed size (phone turned, panel moved): keep the picture inside its edges.
  $effect(() => {
    const next = clampView(untrack(() => view), width, height, content)
    untrack(() => {
      if (next.x !== view.x || next.y !== view.y || next.scale !== view.scale) view = next
    })
  })

  // Keep the frame number in step with what's on screen.
  let frameHandle = 0
  function watchFrames() {
    const v = video
    if (!v || typeof v.requestVideoFrameCallback !== 'function') return
    v.cancelVideoFrameCallback(frameHandle)
    const onFrame: VideoFrameRequestCallback = (_now, meta) => {
      if (!v.paused) frame = frameAt(times, meta.mediaTime)
      frameHandle = v.requestVideoFrameCallback(onFrame)
    }
    frameHandle = v.requestVideoFrameCallback(onFrame)
  }

  function onTime() {
    // Fallback for browsers without requestVideoFrameCallback.
    const v = video
    if (v && !v.paused && typeof v.requestVideoFrameCallback !== 'function') frame = frameAt(times, v.currentTime)
  }

  onDestroy(() => video?.cancelVideoFrameCallback?.(frameHandle))

  // The tab stays built while you're on another tab. The video pauses there, and plays on when you come back.
  let playOnReturn = false
  /** The clip whose first picture is on screen. A new clip fades in then, instead of popping in after a blank frame. */
  let drawnUrl = $state('')
  $effect(() => {
    const shown = visible
    untrack(() => {
      if (!video) return
      if (!shown) {
        playOnReturn = !video.paused
        video.pause()
      } else if (playOnReturn) {
        playOnReturn = false
        void video.play().catch(() => {})
      }
    })
  })

  // ---------- bounce mark and call ----------

  /**
   * The mark and the call change on screen at once; a kept clip is saved to the phone behind it.
   * If that save fails, the change is undone and a note says so.
   */
  function saveChange(undo: () => void) {
    syncKept().catch((e) => {
      undo()
      note = 'Could not save the change. ' + (e instanceof Error ? e.message : '')
    })
  }

  function markBounce() {
    const c = clip
    if (!c) return
    const before = c.bounceTime
    c.bounceTime = onMark ? null : times[frame] // tapping again on the marked frame removes the mark
    saveChange(() => (c.bounceTime = before))
  }

  function jumpToMark() {
    if (bounceFrame === null) return
    showFrame(bounceFrame)
    if (view.scale < 2) view = zoomAt(view, 2, { x: width / 2, y: height / 2 }, width, height, content)
  }

  const ZOOM_STEPS = [2, 4, 6]

  /** Zoom button: 1x → 2x → 4x → 6x around the middle, then back to 1x. For people who don't know pinch. */
  function zoomStep() {
    const next = ZOOM_STEPS.find((z) => z > view.scale + 0.01)
    view = next ? zoomAt(view, next, { x: width / 2, y: height / 2 }, width, height, content) : RESET
  }

  function setCall(call: Call) {
    const c = clip
    if (!c) return
    const before = c.call
    c.call = c.call === call ? 'none' : call
    saveChange(() => (c.call = before))
  }

  // ---------- keep and share ----------

  let note = $state('')
  /** What Keep shows while the phone is still writing: the tap's result, at once. Null when nothing is pending. */
  let pendingKept = $state<boolean | null>(null)
  const kept = $derived(pendingKept ?? !!clip?.keptId)

  async function toggleKeep() {
    if (!clip || pendingKept !== null) return
    const keep = !clip.keptId
    pendingKept = keep // "Kept" shows now; storing a 60 s video can take a moment
    note = ''
    try {
      if (keep) await keepClip()
      else await unkeepClip()
    } catch (e) {
      // Back to how it was, and say why.
      note = (keep ? 'Could not keep this clip. ' : 'Could not remove this clip. ') + (e instanceof Error ? e.message : '')
    } finally {
      pendingKept = null
    }
  }

  async function share() {
    if (!clip) return
    note = ''
    try {
      const r = await shareClip(clip.video, clip.createdAt)
      if (r === 'downloaded') note = 'Downloaded the clip.'
    } catch (e) {
      note = 'Could not share. ' + (e instanceof Error ? e.message : '')
    }
  }

  // ---------- pinch zoom and pan ----------

  const pointers = new Map<number, Point>()
  let pinchStart: { view: View; mid: Point; dist: number } | null = null
  let panFrom: Point | null = null
  let downAt: Point | null = null
  let moved = false
  let lastTap = { t: 0, p: { x: 0, y: 0 } }

  function local(e: PointerEvent | WheelEvent): Point {
    const r = stage!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  function rebase() {
    const p = [...pointers.values()]
    pinchStart = p.length >= 2 ? { view, mid: midpoint(p[0], p[1]), dist: distance(p[0], p[1]) } : null
    panFrom = p.length === 1 ? p[0] : null
  }

  function onDown(e: PointerEvent) {
    try {
      stage?.setPointerCapture(e.pointerId) // keep getting moves if the finger slides off the video
    } catch {
      /* pointer already gone */
    }
    const p = local(e)
    pointers.set(e.pointerId, p)
    if (pointers.size === 1) {
      downAt = p
      moved = false
    } else moved = true // a second finger means a pinch, not a tap
    rebase()
  }

  function onMove(e: PointerEvent) {
    if (!pointers.has(e.pointerId)) return
    const p = local(e)
    pointers.set(e.pointerId, p)
    if (pinchStart) {
      const [a, b] = [...pointers.values()]
      view = pinch(pinchStart, midpoint(a, b), distance(a, b), width, height, content)
    } else if (panFrom) {
      view = pan(view, p.x - panFrom.x, p.y - panFrom.y, width, height, content)
      panFrom = p
    }
    if (downAt && distance(p, downAt) > 10) moved = true
  }

  function onUp(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return
    if (pointers.size === 0 && !moved && downAt) {
      // Double-tap: whole picture ↔ fill the box (like iPhone Photos). Zoomed in: back to the whole picture.
      const now = performance.now()
      if (now - lastTap.t < 350 && distance(downAt, lastTap.p) < 40) {
        if (view.scale > 1.01) view = RESET
        else if (fill > 1.01) view = fillView(width, height, content)
        else view = zoomAt(view, 2, downAt, width, height, content)
        lastTap.t = 0
      } else lastTap = { t: now, p: downAt }
    }
    rebase()
  }

  function onWheel(e: WheelEvent) {
    // Trackpad / mouse wheel zoom, handy on a computer.
    e.preventDefault()
    view = zoomAt(view, view.scale * Math.exp(-e.deltaY / 300), local(e), width, height, content)
  }

  // Stop Safari from zooming the whole page when pinching the video.
  $effect(() => {
    const el = stage
    if (!el) return
    const block = (e: Event) => e.preventDefault()
    el.addEventListener('gesturestart', block)
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('gesturestart', block)
      el.removeEventListener('wheel', onWheel)
    }
  })

  const calls: { id: Exclude<Call, 'none'>; label: string; icon: string; solid: string }[] = [
    { id: 'in', label: 'In', icon: inIcon, solid: inSolidIcon },
    { id: 'out', label: 'Out', icon: outIcon, solid: outSolidIcon },
    { id: 'replay', label: 'Replay', icon: replayIcon, solid: replayIcon },
  ]

  const verdicts: Record<Exclude<Call, 'none'>, string> = { in: 'In', out: 'Out', replay: 'Replay' }

  const secs = (i: number) => (times.length ? times[clampFrame(times, i)] : 0).toFixed(2)
</script>

<div class="screen" id="screen-replay" role="tabpanel" aria-labelledby="tab-replay">
  {#if !clip}
    <div class="empty">
      <h1 class="large-title">Replay</h1>
      <EmptyState
        icon={emptyIcon}
        title="No replay yet"
        text="On Live, tap Save after a close call. The replay opens here."
        action="Go to Live"
        onaction={onback}
      />
    </div>
  {:else}
    <h1 class="visually-hidden">Replay</h1>
    <div class="video-area">
    {#key clip.url}
      <div class="video-frame">
      <div
        class="stage"
        bind:this={stage}
        bind:clientWidth={width}
        bind:clientHeight={height}
        role="img"
        aria-label="Replay video. Double-tap to fill the box or see the whole picture. Pinch to zoom, drag to move."
        onpointerdown={onDown}
        onpointermove={onMove}
        onpointerup={onUp}
        onpointercancel={onUp}
      >
        <div class="zoom" style:transform="translate({view.x}px, {view.y}px) scale({view.scale})">
          <!-- svelte-ignore a11y_media_has_caption -->
          <video
            bind:this={video}
            bind:paused
            src={clip.url}
            playsinline
            muted
            loop
            preload="auto"
            disablepictureinpicture
            class:drawn={drawnUrl === clip.url}
            onloadedmetadata={onLoaded}
            onloadeddata={() => (drawnUrl = clip?.url ?? '')}
            onplaying={() => (drawnUrl = clip?.url ?? '')}
            ontimeupdate={onTime}
            onseeked={() => {
              drawnUrl = clip?.url ?? ''
              if (video?.paused) frame = frameAt(times, video.currentTime)
            }}
          ></video>
        </div>
      </div>
        <div class="pills">
        <button type="button" class="pill glass back" onclick={onback} aria-label="Back to Live">
          <span class="icon sm" aria-hidden="true">{@html backIcon}</span>Live
        </button>
        {#if clip.call !== 'none'}
          {#key clip.call}
            <p class="pill verdict {clip.call}" role="status">{verdicts[clip.call]}</p>
          {/key}
        {/if}
        </div>
        <div class="actions">
          <button
            type="button"
            class="pill glass keep"
            class:kept
            aria-label={kept ? 'Kept in Clips. Remove from Clips' : 'Keep in Clips'}
            onclick={toggleKeep}
          >
            {#key kept}<span class="icon sm pop" aria-hidden="true">{@html kept ? keptIcon : keepIcon}</span>{/key}{kept ? 'Kept' : 'Keep'}
          </button>
          <button type="button" class="pill glass square" aria-label="Share or save to Photos" onclick={share}>
            <span class="icon sm" aria-hidden="true">{@html shareIcon}</span>
          </button>
        </div>
        {#if note}
          <p class="pill glass note" role="status">{note}</p>
        {/if}
        {#if view.scale > 1.01}
          <button type="button" class="pill glass zoom-badge" onclick={() => (view = RESET)} aria-label={filled ? 'Show the whole picture' : 'Reset zoom'}
            >{filled ? 'Fill' : `${view.scale.toFixed(1)}x`} · Reset</button
          >
        {/if}
      </div>
    {/key}
    </div>

    <div class="panel">
    <div class="bar" role="toolbar" aria-label="Playback">
      <button type="button" class="icon-btn" aria-label="Step back one frame" onclick={() => step(-1)} disabled={frame <= 0}>
        <span class="icon" aria-hidden="true">{@html backIcon}</span>
      </button>
      <button type="button" class="icon-btn" aria-label={paused ? 'Play' : 'Pause'} onclick={togglePlay}>
        <span class="icon" aria-hidden="true">{@html paused ? playIcon : pauseIcon}</span>
      </button>
      <button
        type="button"
        class="icon-btn"
        aria-label="Step forward one frame"
        onclick={() => step(1)}
        disabled={frame >= lastFrame}
      >
        <span class="icon" aria-hidden="true">{@html forwardIcon}</span>
      </button>
      <button type="button" class="speed" aria-label="Speed {speed}x. Tap to change." onclick={nextSpeed}>{speed}x</button>
      <button
        type="button"
        class="icon-btn"
        class:on={view.scale > 1.01}
        aria-label={view.scale >= 5.99 ? 'Zoom out to 1x' : 'Zoom in'}
        onclick={zoomStep}
      >
        <span class="icon" aria-hidden="true">{@html zoomIcon}</span>
      </button>
    </div>

    <div class="scrub">
      <div class="track">
        <div class="strip" aria-hidden="true">
          {#each strip as src, i (i)}
            {#if src}<img {src} alt="" />{:else}<span></span>{/if}
          {:else}
            <!-- Skeleton: gray frames pulse until the real pictures are ready. -->
            {#each { length: STRIP_COUNT } as _, i (i)}<span class="skeleton"></span>{/each}
          {/each}
        </div>
        {#if bounceFrame !== null}
          <span class="mark" style:left="{(bounceFrame / Math.max(1, lastFrame)) * 100}%" aria-hidden="true"
            >{@html pinSolidIcon}</span
          >
        {/if}
        <input
          type="range"
          min="0"
          max={lastFrame}
          step="1"
          value={frame}
          aria-label="Frame"
          aria-valuetext="Frame {frame + 1} of {lastFrame + 1}"
          oninput={(e) => showFrame(Number(e.currentTarget.value))}
        />
      </div>
      <div class="readout-row">
        <button type="button" class="jump" aria-label="Back {JUMP_SECONDS} seconds" onclick={() => jump(-JUMP_SECONDS)} disabled={frame <= 0}
          >−{JUMP_SECONDS} s</button
        >
        <p class="readout">Frame {frame + 1} of {lastFrame + 1} · {secs(frame)} s</p>
        <button
          type="button"
          class="jump"
          aria-label="Forward {JUMP_SECONDS} seconds"
          onclick={() => jump(JUMP_SECONDS)}
          disabled={frame >= lastFrame}>+{JUMP_SECONDS} s</button
        >
      </div>
    </div>

    <div class="row">
      <button
        type="button"
        class="btn"
        class:on={onMark}
        aria-label={onMark ? 'Bounce marked on this frame. Remove mark' : undefined}
        onclick={markBounce}
      >
        <span class="icon sm" aria-hidden="true">{@html onMark ? pinSolidIcon : pinIcon}</span>
        {onMark ? 'Marked' : 'Mark bounce'}
      </button>
      <button type="button" class="btn" onclick={jumpToMark} disabled={bounceFrame === null}>Jump to mark</button>
    </div>

    <div class="row calls" role="group" aria-label="Call">
      {#each calls as c (c.id)}
        {@const selected = clip.call === c.id}
        <button
          type="button"
          class="call {c.id}"
          class:selected
          aria-pressed={selected}
          aria-label="Call: {c.label}"
          onclick={() => setCall(c.id)}
        >
          <span class="icon sm" aria-hidden="true">{@html selected ? c.solid : c.icon}</span>
          {c.label}
        </button>
      {/each}
    </div>
    </div>
  {/if}
</div>

<style>
  /* Everything fits on one screen above the tab bar: no scrolling to reach the call buttons. */
  .screen {
    display: flex;
    flex-direction: column;
    height: calc(100dvh - var(--tab-bar-height) - env(safe-area-inset-bottom));
    overflow: hidden;
    padding: calc(env(safe-area-inset-top) + var(--top-bar-height) + var(--gap-group)) env(safe-area-inset-right) var(--gap-rows)
      env(safe-area-inset-left);
  }

  .screen > :global(*:not(.video-area)) {
    flex: none;
  }

  /* No clip yet: same layout as the other large-title screens (Setup, Clips). */
  .screen > .empty {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding: 0 var(--margin);
  }

  .empty h1 {
    margin: 0 0 var(--gap-group); /* same as Clips */
  }

  .stage {
    position: absolute;
    inset: 0;
    touch-action: none;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }

  .zoom {
    width: 100%;
    height: 100%;
    transform-origin: 0 0;
    will-change: transform;
  }

  video {
    pointer-events: none;
    opacity: 0;
    transition: opacity var(--duration-fast) var(--ease);
  }

  video.drawn {
    opacity: 1;
  }

  .back {
    padding-left: var(--space-2);
  }

  /* The touch target is 44pt even though the capsule looks smaller. */
  .back::before {
    content: '';
    position: absolute;
    inset: -4px;
  }

  .verdict {
    color: var(--ink);
    animation: pop var(--duration) var(--ease-spring);
  }

  /* The Keep icon pops a little when it changes, so the tap feels answered. */
  .keep .pop {
    animation: pop var(--duration) var(--ease-spring);
  }

  .verdict.in {
    background: var(--accent);
  }

  .verdict.out {
    background: var(--signal);
  }

  .verdict.replay {
    background: var(--paper);
  }

  /* Keep and Share sit top-right, the same size as the pills on the left. */
  .actions {
    position: absolute;
    top: var(--gap-related);
    right: var(--gap-related);
    display: flex;
    gap: var(--gap-related);
  }

  .actions .pill {
    position: relative;
    border-radius: var(--radius-pill);
  }

  /* 44pt touch target around the 36px pill. */
  .actions .pill::before {
    content: '';
    position: absolute;
    inset: -4px;
  }

  .square {
    width: 36px;
    padding: 0;
    justify-content: center;
  }

  .keep {
    padding-left: var(--space-2);
  }

  .keep.kept {
    color: var(--accent);
  }

  .zoom-badge {
    position: absolute;
    right: var(--gap-related);
    bottom: var(--gap-related);
    border-radius: var(--radius-pill);
  }

  .note {
    animation: fade-in var(--duration) var(--ease);
    position: absolute;
    left: var(--gap-related);
    bottom: var(--gap-related);
    max-width: calc(100% - 2 * var(--gap-related));
    white-space: normal;
  }

  .icon-btn.on {
    color: var(--accent);
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-1);
    margin: var(--gap-group) var(--margin) 0;
    padding: var(--space-1);
    background: var(--surface-2);
    border-radius: var(--radius-pill);
  }

  .icon-btn,
  .speed {
    min-width: var(--touch-min);
    min-height: var(--touch-min);
    border: 0;
    border-radius: var(--radius-pill);
    background: none;
    display: grid;
    place-items: center;
  }

  .speed {
    min-width: 4.2em;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--accent);
  }

  .icon {
    display: block;
    width: 24px;
    height: 24px;
  }

  .icon.sm {
    width: 20px;
    height: 20px;
    flex: none;
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  button:active:not(:disabled) {
    opacity: 0.6;
  }

  button:disabled {
    opacity: 0.35;
  }

  .scrub {
    margin: 0 var(--margin);
  }

  /* The top padding is both the gap under the playback bar and room for the bounce pin, which touches the filmstrip. */
  .track {
    position: relative;
    padding-top: var(--gap-rows);
  }

  /* The filmstrip sits behind the scrubber; the scrubber's handle is a tall Accent bar over it. */
  .strip {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 2px;
    height: 40px;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 1px;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: var(--surface-1);
    box-shadow: inset 0 0 0 1px var(--separator);
  }

  .strip img {
    animation: fade-in var(--duration) var(--ease);
  }

  .strip img,
  .strip span {
    display: block;
    width: 100%;
    height: 100%;
    min-width: 0;
    object-fit: cover;
    opacity: 0.85;
  }

  input[type='range'] {
    position: relative;
    display: block;
    width: 100%;
    height: 44px;
    margin: 0;
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
  }

  input[type='range']::-webkit-slider-runnable-track {
    height: 44px;
    background: transparent;
  }

  input[type='range']::-moz-range-track {
    height: 44px;
    background: transparent;
  }

  input[type='range']::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 6px;
    height: 44px;
    border-radius: 3px;
    background: var(--accent);
    box-shadow: 0 0 0 1.5px var(--ink);
  }

  input[type='range']::-moz-range-thumb {
    width: 6px;
    height: 44px;
    border: 0;
    border-radius: 3px;
    background: var(--accent);
    box-shadow: 0 0 0 1.5px var(--ink);
  }

  input[type='range']:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .readout-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-related);
    margin-top: var(--gap-related);
  }

  /* Looks 36px tall; the touch target is 44pt (::before). "−5 s" never breaks onto two lines. */
  .jump {
    position: relative;
    flex: none;
    white-space: nowrap;
    min-width: var(--touch-min);
    min-height: 36px;
    padding: 0 var(--space-2);
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--fill);
    font-size: var(--footnote-size);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .jump::before {
    content: '';
    position: absolute;
    inset: -4px 0;
  }

  .mark {
    position: absolute;
    top: 0;
    width: 18px;
    height: 18px;
    margin-left: -9px;
    color: var(--accent);
    pointer-events: none;
  }

  .mark :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .readout {
    margin: 0;
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
    color: var(--label-secondary);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }

  .row {
    display: flex;
    gap: var(--gap-related);
    margin: var(--gap-rows) var(--margin) 0;
  }

  /* Large text: if the icon and the word don't fit side by side, the word goes under the icon. */
  .btn,
  .call {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 2px var(--space-2);
    text-align: center;
    min-height: var(--touch-min);
    padding: var(--space-2);
    border-radius: var(--radius-md);
    font-weight: 600;
  }

  .btn {
    border: 0;
    background: var(--fill);
  }

  .btn.on {
    color: var(--accent);
  }

  .calls {
    margin-top: var(--gap-rows);
  }

  /* Three equal outlined buttons; the chosen call fills with its color. */
  .call {
    min-height: 52px;
    background: none;
    border: 1.5px solid var(--separator);
  }

  .call.in.selected {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--ink);
  }

  .call.out.selected {
    background: var(--signal);
    border-color: var(--signal);
    color: var(--ink);
  }

  .call.replay.selected {
    background: var(--paper);
    border-color: var(--paper);
    color: var(--ink);
  }

  /*
    Phone sideways: video on the left at full height, controls in a column on the right
    (like the iPhone Camera app), so the video gets as much room as possible.
  */
  @media (orientation: landscape) and (max-height: 540px) {
    .screen {
      flex-direction: row;
      gap: var(--gap-rows);
      padding-bottom: var(--gap-rows);
    }

    .screen > :global(.video-area) {
      padding-right: 0;
    }

    .empty {
      padding-top: 0;
    }

    .panel {
      width: min(340px, 46vw);
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: var(--space-2);
    }

    .bar,
    .scrub,
    .row {
      margin: 0 0 var(--gap-rows);
    }

    .track {
      padding-top: var(--gap-rows);
    }

    input[type='range'],
    input[type='range']::-webkit-slider-runnable-track,
    input[type='range']::-webkit-slider-thumb {
      height: 36px;
    }

    .strip {
      height: 32px;
    }

    .calls {
      margin-top: 0;
    }

    .call {
      min-height: var(--touch-min);
    }
  }

  /* Large text: let the button rows wrap instead of squeezing. */
  @media (max-width: 360px) {
    .row {
      flex-wrap: wrap;
    }
  }
</style>
