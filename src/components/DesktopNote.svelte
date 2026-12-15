<!--
  Desktop only (Alan, Dec 15): Linecall is made for a phone on the fence. On a wide screen the app sits in a
  phone-width column (tokens.css) and this note sits to its left. Hidden on phones and tablets.
-->
<script lang="ts">
  // The address of this page, without https:// or a trailing slash, e.g. alantoleu.github.io/linecall
  const address = (location.host + import.meta.env.BASE_URL).replace(/\/$/, '')
</script>

<aside class="desktop-note" aria-labelledby="desktop-note-title">
  <svg class="mark" viewBox="2 1 13 13" aria-hidden="true">
    <path class="solid" d="M3 2h2v9h9v2H3z" />
    <circle class="ball" cx="8.5" cy="7.5" r="3.5" />
  </svg>
  <h2 id="desktop-note-title">Made for phones</h2>
  <p>Linecall works best on a phone set on the fence. Open this page on your phone:</p>
  <p class="address">{address}</p>
  <p class="small">You can still try it here with your computer's camera.</p>
</aside>

<style>
  .desktop-note {
    display: none;
  }

  /* Same breakpoint as the desktop column in tokens.css. */
  @media (min-width: 1024px) and (min-height: 600px) and (hover: hover) and (pointer: fine) {
    .desktop-note {
      display: block;
      position: absolute;
      top: 50%;
      right: calc(100% + var(--space-8) * 2);
      width: min(300px, calc((100vw - var(--app-width)) / 2 - var(--space-8) * 3));
      transform: translateY(-50%);
    }
  }

  .mark {
    display: block;
    width: 48px;
    height: 48px;
    margin-bottom: var(--gap-section);
    overflow: visible;
  }

  .solid {
    fill: var(--paper);
  }

  .ball {
    fill: var(--accent);
  }

  h2 {
    margin: 0 0 var(--gap-related);
    font-size: var(--title1-size);
    line-height: var(--title1-leading);
    letter-spacing: var(--title1-tracking);
    font-weight: 700;
  }

  p {
    margin: 0;
    color: var(--label-secondary);
  }

  .address {
    margin-top: var(--gap-group);
    color: var(--paper);
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .small {
    margin-top: var(--gap-section);
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
  }
</style>
