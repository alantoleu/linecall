<script lang="ts">
  // Setup: pick the line the camera faces, then a short checklist before you play.
  // The framing guide is drawn on Live, where the camera is: iPhone lets one page use the camera only once at a time.
  import { onMount } from 'svelte'
  import { LINES } from '../lib/setup/line'
  import { pickLine, setup } from '../lib/setup/setup.svelte'
  // Heroicons (MIT)
  import okIcon from '../icons/check-circle-solid.svg?raw'
  import cameraIcon from '../icons/video-camera.svg?raw'
  import screenIcon from '../icons/sun.svg?raw'
  import batteryIcon from '../icons/battery-50.svg?raw'
  import mountIcon from '../icons/light-bulb.svg?raw'
  import homeIcon from '../icons/device-phone-mobile.svg?raw'

  let { onframe }: { onframe: () => void } = $props()

  let camera = $state<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown')
  const wakeLock = typeof navigator !== 'undefined' && 'wakeLock' in navigator
  const installed =
    typeof matchMedia !== 'undefined' &&
    (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)

  onMount(() => {
    // Not every browser can say whether the camera is allowed. Then the row just says what will happen.
    navigator.permissions
      ?.query({ name: 'camera' as PermissionName })
      .then((p) => {
        camera = p.state
        p.onchange = () => (camera = p.state)
      })
      .catch(() => {})
  })

  const cameraText = $derived(
    camera === 'granted'
      ? 'Camera allowed'
      : camera === 'denied'
        ? 'Camera is off. Allow it for this site in your browser settings.'
        : 'Live asks for the camera. Tap Allow.',
  )

  const rows = $derived([
    { id: 'camera', ok: camera === 'granted', icon: cameraIcon, title: 'Camera', text: cameraText },
    {
      id: 'screen',
      ok: wakeLock,
      icon: screenIcon,
      title: 'Screen stays on',
      text: wakeLock
        ? 'Linecall keeps the screen on while recording.'
        : 'This browser may let the screen sleep. Set Auto-Lock to Never while you play.',
    },
    {
      id: 'battery',
      ok: false,
      icon: batteryIcon,
      title: 'Battery',
      text: 'Start well charged. Low Power Mode can slow the camera, so turn it off.',
    },
    {
      id: 'mount',
      ok: false,
      icon: mountIcon,
      title: 'Mount low, in line with the line',
      text: 'Looking along the line shows the gap between ball and line best. A friendly review, not an official call.',
    },
    {
      id: 'home',
      ok: installed,
      icon: homeIcon,
      title: 'Add to Home Screen',
      text: installed
        ? 'Opened from your Home Screen.'
        : 'Tap Share, then Add to Home Screen. Safari may clear clips from sites you skip for 7 days.',
    },
  ])
</script>

<div class="screen scroll-screen" id="screen-setup" role="tabpanel" aria-labelledby="tab-setup">
  <h1 class="large-title">Setup</h1>

  <h2 class="section">Line the camera faces</h2>
  <div class="segmented" role="radiogroup" aria-label="Line the camera faces">
    {#each LINES as l (l.id)}
      <button
        type="button"
        role="radio"
        aria-checked={setup.line === l.id}
        class:selected={setup.line === l.id}
        onclick={() => pickLine(l.id)}>{l.label}</button
      >
    {/each}
  </div>
  <p class="footnote secondary note">Clips get this name. It does not change the video.</p>

  <button type="button" class="frame-btn" onclick={onframe}>Line up the shot</button>
  <p class="footnote secondary note">Opens Live with a guide line. Put the court line on it.</p>

  <h2 class="section">Before you play</h2>
  <ul class="list" aria-label="Checklist">
    {#each rows as r (r.id)}
      <li class="row">
        <span class="icon" class:ok={r.ok} aria-hidden="true">{@html r.ok ? okIcon : r.icon}</span>
        <span class="text">
          <span class="title">{r.title}{#if r.ok}<span class="sr-only"> (done)</span>{/if}</span>
          <span class="sub">{r.text}</span>
        </span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .screen {
    padding: calc(env(safe-area-inset-top) + var(--top-bar-height) + var(--space-4)) calc(env(safe-area-inset-right) + var(--margin))
      var(--space-6) calc(env(safe-area-inset-left) + var(--margin));
  }

  h1 {
    margin: 0 0 var(--space-2);
  }

  /* iOS grouped-list section header. */
  .section {
    margin: var(--space-6) 0 var(--space-2);
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
    font-weight: 400;
    text-transform: uppercase;
    color: var(--label-secondary);
  }

  /* iOS segmented control: one rounded track, the chosen segment raised. */
  .segmented {
    display: grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    gap: 2px;
    padding: 2px;
    border-radius: var(--radius-sm);
    background: var(--fill);
  }

  .segmented button {
    min-height: 40px;
    padding: 0 var(--space-1);
    border: 0;
    border-radius: 7px;
    background: transparent;
    font-size: var(--subhead-size);
    font-weight: 600;
  }

  .segmented button.selected {
    background: var(--accent);
    color: var(--ink);
  }

  .note {
    margin: var(--space-2) 0 0;
  }

  .frame-btn {
    width: 100%;
    min-height: 50px;
    margin-top: var(--space-5);
    border: 0;
    border-radius: var(--radius-md);
    /* Secondary style: Start recording on Live is the main action, and the picked line already uses Accent. */
    background: var(--fill);
    font-weight: 600;
  }

  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    border-radius: var(--radius-md);
    background: var(--surface-1);
    overflow: hidden;
  }

  .row {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    padding: var(--space-3) var(--space-4);
  }

  .row + .row {
    box-shadow: inset 0 1px 0 var(--separator);
  }

  .icon {
    flex: none;
    width: 24px;
    height: 24px;
    margin-top: 1px;
    color: var(--label-secondary);
  }

  .icon.ok {
    color: var(--accent);
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .title {
    font-weight: 600;
  }

  .sub {
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
    color: var(--label-secondary);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  button:active {
    opacity: 0.7;
  }
</style>
