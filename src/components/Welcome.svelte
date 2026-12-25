<!--
  First-run welcome (PRD flow 1): shown once, before the camera is asked for.
  Laid out like an iOS welcome screen: the mark, a large title, a few feature rows, one button at the bottom.
  It also carries the privacy promise ("Video never leaves your phone").
-->
<script lang="ts">
  // Heroicons (MIT)
  import cameraIcon from '../icons/video-camera.svg?raw'
  import saveIcon from '../icons/backward.svg?raw'
  import zoomIcon from '../icons/magnifying-glass-plus.svg?raw'
  import lockIcon from '../icons/lock-closed.svg?raw'

  let { oncontinue }: { oncontinue: () => void } = $props()

  const rows = [
    { icon: cameraIcon, title: 'Set your phone on the fence', text: 'Point it at a line. It keeps the last 60 seconds of video.' },
    { icon: saveIcon, title: 'Tap Save after a close call', text: 'The replay opens right away.' },
    { icon: zoomIcon, title: 'Settle it frame by frame', text: 'Zoom in and watch the bounce in slow motion, then call it In or Out.' },
    { icon: lockIcon, title: 'Video never leaves your phone', text: "You don't need an account, and nothing is uploaded." },
  ]
</script>

<div class="welcome">
  <div class="content">
    <div class="inner">
    <!-- The app icon's mark (the "Corner"): an L of court lines, the ball touching both. Same drawing as the top bar. -->
    <svg class="mark" viewBox="2 1 13 13" aria-hidden="true">
      <path class="solid" d="M3 2h2v9h9v2H3z" />
      <circle class="ball" cx="8.5" cy="7.5" r="3.5" />
    </svg>
    <h1 class="large-title">Welcome to Linecall</h1>
    <ul>
      {#each rows as r (r.title)}
        <li>
          <span class="icon" aria-hidden="true">{@html r.icon}</span>
          <span class="text">
            <strong>{r.title}</strong>
            <span class="secondary">{r.text}</span>
          </span>
        </li>
      {/each}
    </ul>
    </div>
  </div>

  <div class="bottom">
    <p class="footnote secondary">Next, Linecall asks to use your camera. It never uses the microphone.</p>
    <button type="button" class="continue" onclick={oncontinue}>Continue</button>
  </div>
</div>

<style>
  /* Covers the whole app, top bar and tab bar included, until Continue. */
  .welcome {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    background: var(--ink);
    padding: env(safe-area-inset-top) calc(env(safe-area-inset-right) + var(--margin)) 0
      calc(env(safe-area-inset-left) + var(--margin));
  }

  /* Scrolls on its own if the text is very large; the button stays at the bottom. */
  .content {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overscroll-behavior: none;
    padding: var(--gap-section) 0;
  }

  /* Centered up and down when it fits; when the text is very large it starts at the top and scrolls. */
  .inner {
    margin: auto 0;
  }

  .mark {
    display: block;
    width: 56px;
    height: 56px;
    margin: 0 auto var(--gap-section);
    overflow: visible;
  }

  .solid {
    fill: var(--paper);
  }

  .ball {
    fill: var(--accent);
  }

  h1 {
    margin: 0 0 var(--gap-section);
    text-align: center;
  }

  ul {
    display: flex;
    flex-direction: column;
    gap: var(--gap-section);
    max-width: 30rem;
    margin: 0 auto;
    padding: 0 var(--space-2);
    list-style: none;
  }

  li {
    display: flex;
    align-items: flex-start;
    gap: var(--gap-group);
  }

  .icon {
    flex: none;
    width: 32px;
    height: 32px;
    color: var(--accent);
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: var(--gap-tight);
    font-size: var(--subhead-size);
    line-height: var(--subhead-leading);
  }

  strong {
    font-size: var(--headline-size);
    line-height: var(--body-leading);
    font-weight: 600;
  }

  .bottom {
    display: flex;
    flex-direction: column;
    gap: var(--gap-rows);
    max-width: 30rem;
    width: 100%;
    margin: 0 auto;
    padding: var(--gap-group) 0 calc(env(safe-area-inset-bottom) + var(--gap-group));
    text-align: center;
  }

  .bottom p {
    margin: 0;
  }

  .continue {
    min-height: 50px;
    border: 0;
    border-radius: var(--radius-md);
    background: var(--accent);
    color: var(--ink);
    font-weight: 700;
  }

  .continue:active {
    opacity: 0.7;
  }

  /* Phone sideways: less room above the title. */
  @media (orientation: landscape) and (max-height: 540px) {
    .content {
      padding-top: var(--gap-group);
    }

    .mark {
      display: none;
    }
  }
</style>
