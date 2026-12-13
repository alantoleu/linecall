<script lang="ts">
  import type { Tab } from '../lib/tabs'

  let { tab }: { tab: Tab } = $props()
</script>

<div class="screen" id="screen-{tab.id}" role="tabpanel" aria-labelledby="tab-{tab.id}">
  <h1 class="large-title">{tab.label}</h1>
  <p class="body">{tab.summary}</p>
  <p class="footnote secondary">Coming soon</p>
</div>

<style>
  /* iOS large-title screen: empty 44pt nav bar, then the title on the 16pt layout margin. */
  .screen {
    padding: calc(env(safe-area-inset-top) + var(--nav-bar-height)) calc(env(safe-area-inset-right) + var(--margin))
      var(--space-6) calc(env(safe-area-inset-left) + var(--margin));
  }

  h1 {
    margin: 0 0 var(--space-2);
  }

  p {
    margin: 0 0 var(--space-3);
    max-width: 34em;
  }
</style>
