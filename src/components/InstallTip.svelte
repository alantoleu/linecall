<script lang="ts">
  // "Add to Home Screen" card. Installed, Linecall opens full screen and Safari keeps its clips
  // (Safari can clear a website's storage after 7 days without a visit; Home Screen apps are exempt).
  // Android has no 7-day rule: Chrome clears old sites only when space runs low, and is more likely to protect an installed app.
  import { hideTip, installKind, tipHidden } from '../lib/device/install'
  import { collapse } from '../lib/motion'
  import { installPrompt, promptInstall } from '../lib/device/installPrompt.svelte'
  // Heroicons (MIT)
  import phoneIcon from '../icons/device-phone-mobile.svg?raw'
  import closeIcon from '../icons/x-mark.svg?raw'
  import shareIcon from '../icons/arrow-up-on-square.svg?raw'
  import dotsIcon from '../icons/ellipsis-vertical.svg?raw'
  import linesIcon from '../icons/bars-3.svg?raw'

  const standalone =
    matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  let hidden = $state(tipHidden())

  const kind = $derived(
    installPrompt.installed
      ? 'installed'
      : installKind({
          userAgent: navigator.userAgent,
          maxTouchPoints: navigator.maxTouchPoints,
          standalone,
          canPrompt: !!installPrompt.event,
        }),
  )

  function close() {
    hideTip()
    hidden = true
  }
</script>

{#if !hidden && kind !== 'installed' && kind !== 'other'}
  <section class="install-tip" aria-labelledby="install-title" out:collapse>
    <span class="icon lead" aria-hidden="true">{@html phoneIcon}</span>
    <div class="text">
      {#if kind === 'ios'}
        <h2 id="install-title">Add Linecall to your Home Screen</h2>
        <p>It opens full screen, and your clips are safer: Safari can clear a website's data after 7 days without a visit.</p>
        <ol>
          <!-- Safari's toolbar layouts differ: Share is either in the toolbar or behind •••. Alan, Dec 15. -->
          <li>
            Tap <strong>Share</strong> <span class="glyph" role="img" aria-label="(the square with an arrow)">{@html shareIcon}</span> in
            Safari's toolbar. No Share button? Tap <strong>•••</strong> first.
          </li>
          <li>Tap <strong>View More</strong>, then <strong>Add to Home Screen</strong>.</li>
          <li>Tap <strong>Add</strong>.</li>
        </ol>
      {:else}
        <!-- Android writes "Home screen" with a small s. -->
        <h2 id="install-title">Add Linecall to your Home screen</h2>
        <p>It opens full screen, and your browser is less likely to clear your clips when space runs low.</p>
        {#if kind === 'chrome'}
          <ol>
            <!-- Chrome renamed "Add to Home screen" in 2026, and not every phone has the new name yet. -->
            <li>
              Tap <span class="glyph" role="img" aria-label="More (the three dots)">{@html dotsIcon}</span> next to Chrome's address bar.
            </li>
            <li>Tap <strong>Install and create shortcut</strong>. On some phones it's called <strong>Add to Home screen</strong>.</li>
            <li>Tap <strong>Install</strong>.</li>
          </ol>
        {:else if kind === 'samsung'}
          <ol>
            <li>
              Tap <span class="glyph" role="img" aria-label="Menu (the three lines)">{@html linesIcon}</span> in Samsung Internet's
              toolbar.
            </li>
            <li>Tap <strong>Add page to</strong>, then <strong>Home screen</strong>.</li>
            <li>Tap <strong>Add</strong>.</li>
          </ol>
        {:else}
          <button type="button" class="install" onclick={() => void promptInstall()}>Install app</button>
        {/if}
      {/if}
    </div>
    <button type="button" class="close" aria-label="Hide this tip" onclick={close}>
      <span class="icon" aria-hidden="true">{@html closeIcon}</span>
    </button>
  </section>
{/if}

<style>
  .install-tip {
    display: flex;
    align-items: flex-start;
    gap: var(--gap-rows);
    margin: 0 0 var(--gap-section);
    padding: var(--gap-group) var(--space-2) var(--gap-group) var(--gap-group);
    background: var(--surface-1);
    border-radius: var(--radius-md);
  }

  .text {
    flex: 1;
    min-width: 0;
  }

  h2 {
    margin: 0 0 var(--gap-related);
    font-size: var(--body-size);
    line-height: var(--body-leading);
    font-weight: 700;
  }

  p,
  ol {
    margin: 0;
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
    color: var(--label-secondary);
  }

  ol {
    margin-top: var(--gap-rows);
    padding-left: 1.25em;
  }

  li + li {
    margin-top: var(--gap-related);
  }

  strong {
    color: var(--paper);
    font-weight: 600;
  }

  .icon {
    display: block;
    width: 22px;
    height: 22px;
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* Share icon inline with the text, the size of a capital letter. */
  .glyph {
    display: inline-block;
    width: 1.1em;
    height: 1.1em;
    vertical-align: -0.2em;
    color: var(--paper);
  }

  .glyph :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .lead {
    flex: none;
    margin-top: 1px;
    color: var(--accent);
  }

  .close {
    flex: none;
    margin: calc(-1 * var(--space-2)) 0 0;
    min-width: var(--touch-min);
    min-height: var(--touch-min);
    border: 0;
    background: none;
    display: grid;
    place-items: center;
    color: var(--label-secondary);
  }

  .install {
    margin-top: var(--gap-group);
    min-height: var(--touch-min);
    padding: 0 var(--space-4);
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--accent);
    color: var(--ink);
    font-weight: 700;
  }

  button:active {
    opacity: 0.6;
  }
</style>
