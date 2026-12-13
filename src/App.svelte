<script lang="ts">
  import { DEFAULT_TAB, TABS, type TabId } from './lib/tabs'
  import TabBar from './components/TabBar.svelte'
  import Placeholder from './screens/Placeholder.svelte'
  import Live from './screens/Live.svelte'
  import Replay from './screens/Replay.svelte'
  import { showClip } from './lib/clips/current.svelte'
  import type { SavedClip } from './lib/capture/camera'

  let active: TabId = $state(DEFAULT_TAB)
  const current = $derived(TABS.find((t) => t.id === active) ?? TABS[0])

  function onsaved(clip: SavedClip) {
    showClip(clip)
    active = 'replay'
  }
</script>

<main>
  <!-- Live stays mounted (only hidden) so recording keeps going while you watch a replay. -->
  <div hidden={active !== 'live'}>
    <Live {onsaved} />
  </div>
  {#if active !== 'live'}
    {#key current.id}
      {#if current.id === 'replay'}
        <Replay onback={() => (active = 'live')} />
      {:else}
        <Placeholder tab={current} />
      {/if}
    {/key}
  {/if}
</main>

<TabBar {active} onselect={(id) => (active = id)} />

<style>
  main {
    min-height: 100dvh;
    padding-bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom));
  }
</style>
