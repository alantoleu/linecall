<!--
  Top bar with the app's mark and name (Alan, Dec 13). iOS nav bar size: 44pt under the status bar,
  with a hairline at the bottom to match the tab bar's top edge.
  Hidden with the phone sideways, so the video keeps its full height there.
  DRAFT: ?logo=icon|bounce|none switches between logo options for Alan to compare. Remove after he picks.
-->
<script lang="ts">
  const logo = new URLSearchParams(location.search).get('logo') ?? 'icon'
</script>

<header class="top-bar">
  <p class="name">
    {#if logo === 'icon'}
      <!-- The app icon's mark (Alan's "Corner" pick): an L of court lines, the ball touching both. From the 16px favicon. -->
      <svg class="mark" viewBox="2 1 13 13" aria-hidden="true">
        <path class="solid" d="M3 2h2v9h9v2H3z" />
        <circle class="ball" cx="8.5" cy="7.5" r="3.5" />
      </svg>
    {:else if logo === 'bounce'}
      <!-- A: the bounce. The ball comes down, hits the court line and bounces up. -->
      <svg class="mark" viewBox="0 0 24 24" aria-hidden="true">
        <path class="line" d="M2 20.5H22" />
        <path class="path" d="M3 5C6 8.5 9 13 10.5 19C12.5 13.5 14.5 10.5 16.5 9" />
        <circle class="ball" cx="19.5" cy="7.5" r="2.75" />
      </svg>
    {/if}
    Linecall
  </p>
</header>

<style>
  .top-bar {
    position: fixed;
    inset: 0 0 auto 0;
    z-index: 10;
    height: calc(env(safe-area-inset-top) + var(--top-bar-height));
    padding: env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);
    display: grid;
    place-items: center;
    background: var(--ink);
    border-bottom: 0.5px solid var(--separator);
    -webkit-user-select: none;
    user-select: none;
  }

  .name {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--headline-size);
    line-height: var(--body-leading);
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .mark {
    width: 22px;
    height: 22px;
    flex: none;
    overflow: visible;
  }

  .line,
  .path {
    fill: none;
    stroke: var(--paper);
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .solid {
    fill: var(--paper);
  }

  .ball {
    fill: var(--accent);
  }

  @media (orientation: landscape) and (max-height: 540px) {
    .top-bar {
      display: none;
    }
  }
</style>
