<script lang="ts">
  import { TABS, type TabId } from '../lib/tabs'
  import { rovingTarget } from '../lib/a11y/roving'
  // Heroicons (MIT): outline by default, solid for the selected tab
  import videoCamera from '../icons/video-camera.svg?raw'
  import videoCameraSolid from '../icons/video-camera-solid.svg?raw'
  import playCircle from '../icons/play-circle.svg?raw'
  import playCircleSolid from '../icons/play-circle-solid.svg?raw'
  import film from '../icons/film.svg?raw'
  import filmSolid from '../icons/film-solid.svg?raw'

  let { active, onselect }: { active: TabId; onselect: (id: TabId) => void } = $props()

  const icons: Record<TabId, { outline: string; solid: string }> = {
    live: { outline: videoCamera, solid: videoCameraSolid },
    replay: { outline: playCircle, solid: playCircleSolid },
    clips: { outline: film, solid: filmSolid },
  }

  // Keyboard: like native tabs, only the selected tab is a Tab stop; the arrow keys (and Home, End) switch tabs.
  function onkeydown(e: KeyboardEvent) {
    const next = rovingTarget(TABS.findIndex((t) => t.id === active), TABS.length, e.key)
    if (next === null) return
    e.preventDefault()
    onselect(TABS[next].id)
    document.getElementById(`tab-${TABS[next].id}`)?.focus()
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
        aria-controls={selected ? `screen-${tab.id}` : undefined}
        tabindex={selected ? 0 : -1}
        class:selected
        onclick={() => onselect(tab.id)}
        {onkeydown}
      >
        {#key selected}
          <span class="icon" class:pop={selected} aria-hidden="true">{@html selected ? icons[tab.id].solid : icons[tab.id].outline}</span>
        {/key}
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
    z-index: 10; /* above the tabs, which sit in their own layers (App.svelte) */
    background: var(--ink);
    border-top: 0.5px solid var(--separator);
    padding: 0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
    -webkit-user-select: none;
    user-select: none;
  }

  [role='tablist'] {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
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

  /* The tab you pick pops a little, like iOS tab icons. */
  .icon.pop {
    animation: pop var(--duration) var(--ease-spring);
  }

  .icon :global(svg) {
    width: 100%;
    height: 100%;
    display: block;
  }

  /* Like iOS, tab labels barely grow with large text: the bar keeps its height and never covers the screen above. */
  .label {
    font-size: min(var(--tab-label-size), 11px);
    line-height: 1.2;
    font-weight: 500;
    letter-spacing: 0.01em;
    text-align: center;
  }
</style>
