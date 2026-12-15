<script lang="ts">
  // Setup, as a sheet over Live: pick the line and see where to put the phone, with the camera still showing behind.
  // A native <dialog>, so focus stays inside and Escape (or a swipe Back on Android) closes it.
  import CourtDiagram from './CourtDiagram.svelte'
  import { LINES } from '../lib/setup/line'
  import { MOUNT_TIP } from '../lib/setup/court'
  import { pickLine, setup } from '../lib/setup/setup.svelte'
  import { rovingTarget } from '../lib/a11y/roving'
  // Heroicons (MIT)
  import closeIcon from '../icons/x-mark.svg?raw'

  let { open, onclose }: { open: boolean; onclose: () => void } = $props()

  let dialog = $state<HTMLDialogElement>()
  let sheet = $state<HTMLDivElement>()

  $effect(() => {
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // showModal() focuses the X, and iPhone Safari then draws a focus ring around it. Focus the sheet instead:
      // nothing is highlighted, and keyboard users still Tab to the X first.
      sheet?.focus({ preventScroll: true })
    } else if (!open && dialog.open) dialog.close()
  })

  // Keyboard: like radio buttons, the line picker is one Tab stop and the arrow keys pick the next line.
  function onLineKey(e: KeyboardEvent) {
    const next = rovingTarget(Math.max(0, LINES.findIndex((l) => l.id === setup.line)), LINES.length, e.key)
    if (next === null) return
    e.preventDefault()
    pickLine(LINES[next].id)
    document.getElementById(`line-${LINES[next].id}`)?.focus()
  }

  // Tapping the dimmed camera above the sheet closes it, like an iOS sheet.
  function onclick(e: MouseEvent) {
    if (e.target === dialog) onclose()
  }
</script>

<dialog bind:this={dialog} aria-labelledby="setup-title" {onclick} onclose={() => open && onclose()}>
  <div class="sheet" bind:this={sheet} tabindex="-1">
    <header>
      <h2 id="setup-title" class="title">Set up</h2>
      <button type="button" class="close" aria-label="Close" onclick={onclose}>
        <span class="icon" aria-hidden="true">{@html closeIcon}</span>
      </button>
    </header>

    <p class="label" id="line-label">Line to film</p>
    <div class="segmented" role="radiogroup" aria-labelledby="line-label">
      {#each LINES as l, i (l.id)}
        <button
          type="button"
          role="radio"
          id="line-{l.id}"
          tabindex={setup.line === l.id || (!setup.line && i === 0) ? 0 : -1}
          aria-checked={setup.line === l.id}
          class:selected={setup.line === l.id}
          onclick={() => pickLine(l.id)}
          onkeydown={onLineKey}>{l.label}</button
        >
      {/each}
    </div>

    {#if setup.line}
      <div class="court"><CourtDiagram line={setup.line} /></div>
      <p class="tip"><strong>{MOUNT_TIP[setup.line]}</strong></p>
      <p class="tip secondary">Mount it low, so the line runs straight away from the camera. Then put the line on the guide.</p>
    {:else}
      <p class="tip secondary">Pick the line that gets the most close calls. Clips are named after it.</p>
    {/if}

    <button type="button" class="done" disabled={!setup.line} onclick={onclose}>Done</button>
  </div>
</dialog>

<style>
  dialog {
    /* Anchored to the bottom, full width on a phone, like an iOS sheet. */
    position: fixed;
    inset: auto 0 0 0;
    width: 100%;
    /* On desktop, the same width as the app's phone column (tokens.css). */
    max-width: var(--app-width, 520px);
    max-height: calc(100dvh - env(safe-area-inset-top) - var(--space-4));
    margin: 0 auto;
    padding: 0;
    border: 0;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    background: var(--ink);
    color: var(--paper);
    box-shadow: inset 0 0.5px 0 var(--separator);
    overflow-y: auto;
    overscroll-behavior: none;
  }

  dialog::backdrop {
    background: rgb(18 19 20 / 0.45);
  }

  dialog[open] {
    animation: rise 0.25s var(--ease);
  }

  @keyframes rise {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation: none;
    }
  }

  .sheet:focus {
    outline: none;
  }

  .sheet {
    display: flex;
    flex-direction: column;
    padding: var(--space-2) calc(env(safe-area-inset-right) + var(--margin)) calc(env(safe-area-inset-bottom) + var(--gap-group))
      calc(env(safe-area-inset-left) + var(--margin));
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
  }

  .title {
    margin: 0;
    font-size: var(--title3-size);
    line-height: var(--title3-leading);
    font-weight: 700;
  }

  .close {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-right: -10px;
    border: 0;
    background: transparent;
  }

  .close .icon {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--fill);
  }

  .close .icon :global(svg) {
    width: 18px;
    height: 18px;
  }

  .label {
    margin: var(--gap-group) 0 var(--gap-related);
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
    text-transform: uppercase;
    color: var(--label-secondary);
  }

  /* iOS segmented control: one rounded track, the chosen segment in Accent. */
  /* Equal segments; with large text, a name that doesn't fit wraps, or the last segment moves to a second row. */
  .segmented {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    padding: 2px;
    border-radius: var(--radius-sm);
    background: var(--fill);
  }

  .segmented button {
    flex: 1 1 0;
    min-width: min-content;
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

  .court {
    margin: var(--gap-group) 0 0;
    padding: var(--gap-group);
    border-radius: var(--radius-md);
    background: var(--surface-1);
  }

  .tip {
    margin: var(--gap-related) 0 0;
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
  }

  .done {
    min-height: 50px;
    margin-top: var(--gap-section);
    border: 0;
    border-radius: var(--radius-md);
    background: var(--accent);
    color: var(--ink);
    font-weight: 700;
  }

  .done:disabled {
    opacity: 0.4;
  }

  button:active:not(:disabled) {
    opacity: 0.7;
  }

  /* Phone sideways: not much height, so the court drawing stays small. */
  @media (orientation: landscape) and (max-height: 540px) {
    .court {
      max-width: 320px;
      align-self: center;
    }
  }
</style>
