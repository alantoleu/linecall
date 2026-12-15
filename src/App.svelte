<script lang="ts">
  import { DEFAULT_TAB, TABS, type TabId } from './lib/tabs'
  import TabBar from './components/TabBar.svelte'
  import TopBar from './components/TopBar.svelte'
  import DesktopNote from './components/DesktopNote.svelte'
  import Live from './screens/Live.svelte'
  import Replay from './screens/Replay.svelte'
  import Clips from './screens/Clips.svelte'
  import Welcome from './components/Welcome.svelte'
  import { markWelcomed, welcomed } from './lib/setup/welcome'
  import { showClip } from './lib/clips/current.svelte'
  import type { SavedClip } from './lib/capture/camera'

  let active: TabId = $state(DEFAULT_TAB)
  /** First visit: the welcome shows first, and the camera waits for Continue (PRD flow 1). */
  let showWelcome = $state(!welcomed())
  const current = $derived(TABS.find((t) => t.id === active) ?? TABS[0])

  function onsaved(clip: SavedClip) {
    showClip(clip)
    active = 'replay'
  }
</script>

<div class="app" inert={showWelcome} aria-hidden={showWelcome}>
  <TopBar />

  <main>
    <!--
      Live stays mounted so recording keeps going while you watch a replay.
      It is hidden without display:none: iPhone Safari shrinks a camera preview that comes back from display:none.
    -->
    <div class="live-layer" class:away={active !== 'live'} aria-hidden={active !== 'live'} inert={active !== 'live'}>
      <Live {onsaved} visible={active === 'live' && !showWelcome} />
    </div>
    {#if active !== 'live'}
      {#key current.id}
        {#if current.id === 'replay'}
          <Replay onback={() => (active = 'live')} />
        {:else if current.id === 'clips'}
          <Clips onopen={() => (active = 'replay')} />
        {/if}
      {/key}
    {/if}
  </main>

  <TabBar {active} onselect={(id) => (active = id)} />

</div>

{#if showWelcome}
  <Welcome
    oncontinue={() => {
      markWelcomed()
      showWelcome = false
    }}
  />
{/if}

<DesktopNote />

<style>
  .app {
    display: contents;
  }

  /* Off screen but still laid out at full size, so the preview never has to resize. */
  .live-layer.away {
    position: fixed;
    inset: 0;
    visibility: hidden;
    pointer-events: none;
    z-index: -1;
  }

  main {
    min-height: 100dvh;
    padding-bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom));
  }
</style>
