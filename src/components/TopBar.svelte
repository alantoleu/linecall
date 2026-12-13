<!--
  Top bar with the app's name (Alan, Dec 13). iOS nav bar size: 44pt under the status bar.
  Hidden with the phone sideways, so the video keeps its full height there.
-->
<header class="top-bar">
  <p class="name">Linecall</p>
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
    -webkit-user-select: none;
    user-select: none;
  }

  .name {
    margin: 0;
    font-size: var(--headline-size);
    line-height: var(--body-leading);
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  @media (orientation: landscape) and (max-height: 540px) {
    .top-bar {
      display: none;
    }
  }
</style>
