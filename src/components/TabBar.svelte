<script lang="ts">
  import { TABS, type TabId } from '../lib/tabs'
  // Heroicons (MIT): outline by default, solid for the selected tab
  import viewfinder from '../icons/viewfinder-circle.svg?raw'
  import viewfinderSolid from '../icons/viewfinder-circle-solid.svg?raw'
  import videoCamera from '../icons/video-camera.svg?raw'
  import videoCameraSolid from '../icons/video-camera-solid.svg?raw'
  import playCircle from '../icons/play-circle.svg?raw'
  import playCircleSolid from '../icons/play-circle-solid.svg?raw'
  import film from '../icons/film.svg?raw'
  import filmSolid from '../icons/film-solid.svg?raw'

  let { active, onselect }: { active: TabId; onselect: (id: TabId) => void } = $props()

  const icons: Record<TabId, { outline: string; solid: string }> = {
    setup: { outline: viewfinder, solid: viewfinderSolid },
    live: { outline: videoCamera, solid: videoCameraSolid },
    replay: { outline: playCircle, solid: playCircleSolid },
    clips: { outline: film, solid: filmSolid },
  }
</script>

<nav class="tab-bar" aria-label="Main">
  <div role="tablist">
    {#each TABS as tab (tab.id)}
      {@const selected = tab.id === active}
      <button
        type="button"
        role="tab"
        id="tab-{tab.id}"
        aria-selected={selected}
        aria-controls="screen-{tab.id}"
        class:selected
        onclick={() => onselect(tab.id)}
      >
        <span class="icon" aria-hidden="true">{@html selected ? icons[tab.id].solid : icons[tab.id].outline}</span>
        <span class="label">{tab.label}</span>
      </button>
    {/each}
  </div>
</nav>

<style>
  /* iOS tab bar: 49pt tall plus the home-indicator safe area, hairline on top. */
  .tab-bar {
    position: fixed;
    inset: auto 0 0 0;
    background: var(--ink);
    border-top: 0.5px solid var(--separator);
    padding: 0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
    -webkit-user-select: none;
    user-select: none;
  }

  [role='tablist'] {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    max-width: 40rem;
    margin: 0 auto;
  }

  button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    gap: 2px;
    min-height: var(--tab-bar-height);
    min-width: var(--touch-min);
    padding: 6px 2px 4px;
    background: none;
    border: 0;
    color: var(--label-secondary);
    cursor: pointer;
    transition: color var(--duration-fast) var(--ease), opacity var(--duration-fast) var(--ease);
  }

  button:active {
    opacity: 0.6;
  }

  button.selected {
    color: var(--accent);
  }

  .icon {
    display: block;
    width: var(--tab-icon-size);
    height: var(--tab-icon-size);
  }

  .icon :global(svg) {
    width: 100%;
    height: 100%;
    display: block;
  }

  .label {
    font-size: var(--tab-label-size);
    line-height: 1.2;
    font-weight: 500;
    letter-spacing: 0.01em;
    text-align: center;
  }
</style>
