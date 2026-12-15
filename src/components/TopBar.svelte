<!--
  Top bar with the app's mark and name (Alan, Dec 13). iOS nav bar size: 44pt under the status bar,
  with a hairline at the bottom to match the tab bar's top edge.
  Hidden with the phone sideways, so the video keeps its full height there.
-->

<header class="top-bar">
  <p class="name">
    <!-- The app icon's mark (Alan's "Corner" pick): an L of court lines, the ball touching both. From the 16px favicon. -->
    <svg class="mark" viewBox="2 1 13 13" aria-hidden="true">
      <path class="solid" d="M3 2h2v9h9v2H3z" />
      <circle class="ball" cx="8.5" cy="7.5" r="3.5" />
    </svg>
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
    /* Grows with large text up to 22px, so it always fits the 44pt bar (iOS caps its nav bar titles the same way). */
    font-size: min(var(--headline-size), 22px);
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
