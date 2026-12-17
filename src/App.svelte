<script lang="ts">
  import { DEFAULT_TAB, type TabId } from './lib/tabs'
  import TabBar from './components/TabBar.svelte'
  import TopBar from './components/TopBar.svelte'
  import DesktopNote from './components/DesktopNote.svelte'
  import Live from './screens/Live.svelte'
  import Replay from './screens/Replay.svelte'
  import Clips from './screens/Clips.svelte'
  import Welcome from './components/Welcome.svelte'
  import { markWelcomed, welcomed } from './lib/setup/welcome'
  import { refreshLibrary, showClip } from './lib/clips/current.svelte'
  import type { SavedClip } from './lib/capture/camera'
  import { onMount } from 'svelte'
  import { duration } from './lib/motion'
  import { fade } from 'svelte/transition'

  let active: TabId = $state(DEFAULT_TAB)
  /** First visit: the welcome shows first, and the camera waits for Continue (PRD flow 1). */
  let showWelcome = $state(!welcomed())
  /**
   * Tabs opened so far. A tab is built the first time it opens and then stays, hidden, like iOS tabs:
   * coming back shows it as you left it, with no reload and no blink (Alan, Dec 17).
   * Built on first open, not at start, so thumbnails don't load while Live is recording.
   */
  let opened = $state<Record<TabId, boolean>>({ live: true, replay: false, clips: false })
  $effect(() => {
    opened[active] = true
  })

  /**
   * Switching tabs cross-fades: the new tab fades in over the old one, which stays on screen underneath until the fade ends.
   * (Fading in over an empty screen would dip to black, which reads as a blink.)
   */
  const FADE_MS = 150
  let leaving = $state<TabId | null>(null)
  let leaveTimer = 0
  function go(id: TabId) {
    if (id === active) return
    leaving = active
    active = id
    clearTimeout(leaveTimer)
    leaveTimer = window.setTimeout(() => (leaving = null), duration(FADE_MS))
  }

  // The list of kept clips (details only, no video) loads at start, so Clips opens filled in.
  onMount(() => void refreshLibrary())

  function onsaved(clip: SavedClip) {
    showClip(clip)
    go('replay')
  }
</script>

<div class="app" inert={showWelcome} aria-hidden={showWelcome}>
  <TopBar />

  <main>
    <!--
      Live stays mounted so recording keeps going while you watch a replay.
      It is hidden without display:none: iPhone Safari shrinks a camera preview that comes back from display:none.
    -->
    <div class="layer" class:away={active !== 'live' && leaving !== 'live'}
        class:leaving={leaving === 'live'} aria-hidden={active !== 'live'} inert={active !== 'live'}>
      <Live {onsaved} visible={active === 'live' && !showWelcome} />
    </div>
    {#if opened.replay}
      <div class="layer" class:away={active !== 'replay' && leaving !== 'replay'}
        class:leaving={leaving === 'replay'} aria-hidden={active !== 'replay'} inert={active !== 'replay'}>
        <Replay onback={() => go('live')} visible={active === 'replay'} />
      </div>
    {/if}
    {#if opened.clips}
      <div class="layer" class:away={active !== 'clips' && leaving !== 'clips'}
        class:leaving={leaving === 'clips'} aria-hidden={active !== 'clips'} inert={active !== 'clips'}>
        <Clips onopen={() => go('replay')} />
      </div>
    {/if}
  </main>

  <TabBar {active} onselect={go} />

</div>

{#if showWelcome}
  <!-- Continue: the welcome fades away and the app shows through. -->
  <div class="welcome-layer" out:fade={{ duration: duration(250) }}>
    <Welcome
      oncontinue={() => {
        markWelcomed()
        showWelcome = false
      }}
    />
  </div>
{/if}

<DesktopNote />

<style>
  .app {
    display: contents;
  }

  /* The tab on screen fades in, quickly, like switching tabs on iOS. */
  /* Each tab is opaque, so a cross-fade shows the old tab turning into the new one, never both on top of each other. */
  .layer {
    position: relative;
    z-index: 1;
    min-height: calc(100dvh - var(--tab-bar-height) - env(safe-area-inset-bottom));
    background: var(--ink);
    animation: tab-in var(--duration-fast) var(--ease);
  }

  @keyframes tab-in {
    from {
      opacity: 0;
    }
  }

  .welcome-layer {
    position: relative;
    z-index: 20;
  }

  /* The tab you just left: stays on screen under the new one while it fades in. */
  .layer.leaving {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    animation: none;
  }

  /* Hidden tabs: off screen but still laid out at full size, so nothing has to resize or reload when they come back. */
  .layer.away {
    position: fixed;
    inset: 0;
    visibility: hidden;
    pointer-events: none;
    z-index: -1;
    animation: none;
  }

  main {
    min-height: 100dvh;
    padding-bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom));
  }
</style>
