<script lang="ts">
  import { DEFAULT_TAB, TABS, type TabId } from './lib/tabs'
  import TabBar from './components/TabBar.svelte'
  import Placeholder from './screens/Placeholder.svelte'

  let active: TabId = $state(DEFAULT_TAB)
  const current = $derived(TABS.find((t) => t.id === active) ?? TABS[0])
</script>

<main>
  {#key current.id}
    <Placeholder tab={current} />
  {/key}
</main>

<TabBar {active} onselect={(id) => (active = id)} />

<style>
  main {
    min-height: 100dvh;
    padding-bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom));
  }
</style>
