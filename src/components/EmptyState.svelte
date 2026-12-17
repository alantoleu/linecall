<!--
  An empty screen, like iOS's "content unavailable" view: a large icon, a short title,
  one line on what to do, and at most one button. Centered in the space it is given.
-->
<script lang="ts">
  let {
    icon,
    title,
    text,
    action,
    onaction,
  }: { icon: string; title: string; text: string; action?: string; onaction?: () => void } = $props()
</script>

<div class="empty">
  <span class="icon" aria-hidden="true">{@html icon}</span>
  <h2>{title}</h2>
  <p>{text}</p>
  {#if action && onaction}
    <button type="button" onclick={onaction}>{action}</button>
  {/if}
</div>

<style>
  .empty {
    animation: fade-in var(--duration) var(--ease);
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--gap-related);
    padding: var(--gap-section) var(--margin);
    text-align: center;
  }

  .icon {
    width: 48px;
    height: 48px;
    margin-bottom: var(--gap-related);
    color: var(--label-secondary);
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  h2 {
    margin: 0;
    font-size: var(--title3-size);
    line-height: var(--title3-leading);
    letter-spacing: var(--title3-tracking);
    font-weight: 700;
  }

  p {
    margin: 0;
    max-width: 22em;
    color: var(--label-secondary);
  }

  button {
    min-height: var(--touch-min);
    margin-top: var(--gap-related);
    padding: 0 var(--space-4);
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--accent);
    color: var(--ink);
    font-weight: 700;
  }

  button:active {
    opacity: 0.7;
  }
</style>
