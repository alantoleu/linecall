<script lang="ts">
  // Clips: the replays you kept. Tap one to watch it in Replay. Share or delete each one.
  import { onDestroy, onMount } from 'svelte'
  import { collapse } from '../lib/motion'
  import { deleteKept, getKeptVideo, library, openKept, refreshLibrary } from '../lib/clips/current.svelte'
  import { formatBytes, type ClipMeta } from '../lib/clips/clipStore'
  import { clipClock, clipTime, groupByDay, thumbTime } from '../lib/clips/format'
  import { shareClip } from '../lib/clips/share'
  // Heroicons (MIT)
  import shareIcon from '../icons/arrow-up-on-square.svg?raw'
  import trashIcon from '../icons/trash.svg?raw'
  import { lineLabel } from '../lib/setup/line'
  import InstallTip from '../components/InstallTip.svelte'
  import EmptyState from '../components/EmptyState.svelte'
  import emptyIcon from '../icons/film.svg?raw'

  let { onopen }: { onopen: () => void } = $props()

  const callLabel = { in: 'In', out: 'Out', replay: 'Replay' } as const
  const isEmpty = $derived(library.loaded && !library.error && library.clips.length === 0)

  /** Video URLs for the thumbnails, by clip id. */
  let thumbs = $state<Record<string, string>>({})
  /** Thumbnails that show a picture. Until then the gray box pulses. */
  let drawn = $state<Record<string, boolean>>({})
  let note = $state('')

  async function loadThumbs(clips: ClipMeta[]) {
    for (const c of clips) {
      if (thumbs[c.id]) continue
      const v = await getKeptVideo(c.id)
      if (v) thumbs[c.id] = URL.createObjectURL(v)
    }
  }

  $effect(() => {
    void loadThumbs(library.clips)
  })

  onMount(() => void refreshLibrary())
  onDestroy(() => Object.values(thumbs).forEach((u) => URL.revokeObjectURL(u)))

  async function open(id: string) {
    note = ''
    if (await openKept(id)) onopen()
    else note = 'That clip is gone.'
  }

  async function share(c: ClipMeta) {
    note = ''
    try {
      const v = await getKeptVideo(c.id)
      if (!v) return void (note = 'That clip is gone.')
      if ((await shareClip(v, c.createdAt)) === 'downloaded') note = 'Downloaded the clip.'
    } catch (e) {
      note = 'Could not share. ' + (e instanceof Error ? e.message : '')
    }
  }

  async function remove(c: ClipMeta) {
    if (!confirm(`Delete the clip from ${clipTime(c.createdAt)}? This can't be undone.`)) return
    note = ''
    try {
      await deleteKept(c.id) // the card leaves at once; it comes back if the delete fails
    } catch (e) {
      note = 'Could not delete the clip. ' + (e instanceof Error ? e.message : '')
      return
    }
    if (thumbs[c.id]) {
      URL.revokeObjectURL(thumbs[c.id])
      delete thumbs[c.id]
    }
  }
</script>

<div class="screen scroll-screen" class:is-empty={isEmpty} id="screen-clips" role="tabpanel" aria-labelledby="tab-clips">
  <h1 class="large-title">Clips</h1>
  <InstallTip />

  {#if !library.loaded}
    <!-- Skeleton: gray card shapes while the list loads, the same size as real cards, so nothing jumps. -->
    <div class="day" aria-hidden="true"><span class="day-bar skeleton"></span></div>
    <ul class="list" aria-hidden="true">
      {#each [0, 1, 2] as i (i)}
        <li class="row">
          <span class="open">
            <span class="thumb skeleton"></span>
            <span class="text">
              <span class="bar skeleton" style:width="40%"></span>
              <span class="bar skeleton sub-bar" style:width="65%"></span>
            </span>
          </span>
        </li>
      {/each}
    </ul>
    <p class="visually-hidden" role="status">Loading clips</p>
  {:else if library.error}
    <p class="body">Could not open your clips. {library.error}</p>
  {:else if isEmpty}
    <EmptyState icon={emptyIcon} title="No clips yet" text="In Replay, tap Keep to save a clip here. Clips stay on this phone." />
  {:else}
    {#each groupByDay(library.clips) as g (g.day)}
    <h2 class="day">{g.day}</h2>
    <ul class="list" aria-label="Clips from {g.day}">
      {#each g.clips as c (c.id)}
        <!-- A deleted clip folds away, and the clips below slide up into its place. -->
        <li class="row" out:collapse>
          <button type="button" class="open" onclick={() => open(c.id)} aria-label="Watch the clip from {clipTime(c.createdAt)}">
            <span class="thumb" class:skeleton={!drawn[c.id]} aria-hidden="true">
              {#if thumbs[c.id]}
                <!-- svelte-ignore a11y_media_has_caption -->
                <video
                  src="{thumbs[c.id]}#t={thumbTime(c.durationSeconds, c.bounceTime)}"
                  muted
                  playsinline
                  preload="metadata"
                  onloadeddata={() => (drawn[c.id] = true)}
                  onseeked={() => (drawn[c.id] = true)}
                ></video>
              {/if}
            </span>
            <span class="text">
              <!-- The call sits beside the time, so the facts line has the whole width and doesn't wrap
                   just because a tag ("Out") is wider. -->
              <span class="head">
                <span class="title">{clipClock(c.createdAt)}</span>
                {#if c.call !== 'none'}
                  <span class="tag {c.call}">{callLabel[c.call]}</span>
                {/if}
              </span>
              <!-- Each part stays on one line ("4 s", never "4" and "s"), so large text wraps between them. -->
              <span class="sub">
                {#if c.line}<span class="part">{lineLabel(c.line)} ·</span> {/if}<span class="part"
                  >{Math.round(c.durationSeconds)} s ·</span
                >
                <span class="part">{formatBytes(c.bytes)}</span>
              </span>
            </span>
          </button>
          <!-- Each label names its clip, so a screen reader's list of buttons isn't "Share, Share, Share". -->
          <button type="button" class="icon-btn" aria-label="Share the clip from {clipTime(c.createdAt)}" onclick={() => share(c)}>
            <span class="icon" aria-hidden="true">{@html shareIcon}</span>
          </button>
          <button type="button" class="icon-btn" aria-label="Delete the clip from {clipTime(c.createdAt)}" onclick={() => remove(c)}>
            <span class="icon" aria-hidden="true">{@html trashIcon}</span>
          </button>
        </li>
      {/each}
    </ul>
    {/each}
  {/if}

  {#if note}
    <p class="footnote" role="status">{note}</p>
  {/if}
  {#if library.usedBytes != null && library.clips.length > 0}
    <p class="footnote secondary">Linecall uses {formatBytes(library.usedBytes)} on this phone. Clips stay on this phone only.</p>
  {/if}
</div>

<style>
  .screen {
    /* 16pt of room between the top bar and the large title (Alan, Dec 13). */
    padding: calc(env(safe-area-inset-top) + var(--top-bar-height) + var(--gap-group)) calc(env(safe-area-inset-right) + var(--margin))
      var(--gap-section) calc(env(safe-area-inset-left) + var(--margin));
  }

  /* Nothing kept yet: the empty state fills the space under the title (and the install tip). */
  .is-empty {
    display: flex;
    flex-direction: column;
  }

  h1 {
    margin: 0 0 var(--gap-group); /* same as Replay */
  }

  p {
    margin: 0 0 var(--gap-related);
    max-width: 34em;
  }

  /* Footnotes sit just under the group they describe. */
  .footnote {
    margin-top: var(--gap-related);
  }

  /* iOS section header above each day's group. */
  .day {
    margin: var(--gap-section) 0 var(--gap-related) var(--gap-group);
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
    font-weight: 600;
    color: var(--label-secondary);
  }

  /* The first day follows the title (or the install tip), which already leave room. */
  .day:first-of-type {
    margin-top: 0;
  }

  /* iOS inset grouped list. */
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    background: var(--surface-1);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    padding-right: var(--space-2);
  }

  .row + .row {
    border-top: 1px solid var(--separator);
  }

  .open {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 64px;
    padding: var(--space-2) var(--space-2) var(--space-2) var(--gap-group);
    border: 0;
    background: none;
    text-align: left;
  }

  .thumb {
    flex: none;
    width: 72px;
    height: 48px;
    border-radius: var(--radius-sm);
    background: var(--fill);
    overflow: hidden;
  }

  /* Skeleton text lines: the height of one line of text, so the real text takes the same space. */
  .bar {
    display: block;
    height: 0.8em;
    margin: 0.35em 0;
    border-radius: var(--radius-sm);
  }

  .sub-bar {
    height: 0.65em;
  }

  .day-bar {
    display: inline-block;
    width: 3.5em;
    height: 0.9em;
    vertical-align: middle;
    border-radius: var(--radius-sm);
  }

  .thumb video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
  }

  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .title {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .sub {
    margin-top: 2px;
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
    color: var(--label-secondary);
    font-variant-numeric: tabular-nums;
  }

  .part {
    white-space: nowrap;
  }

  /* Same colors as the call buttons in Replay. */
  .tag {
    flex: none;
    padding: 0 var(--space-2);
    border-radius: var(--radius-pill);
    font-size: var(--footnote-size);
    line-height: var(--footnote-leading);
    font-weight: 700;
    color: var(--ink);
  }

  .tag.in {
    background: var(--accent);
  }

  .tag.out {
    background: var(--signal);
  }

  .tag.replay {
    background: var(--paper);
  }

  .icon-btn {
    flex: none;
    min-width: var(--touch-min);
    min-height: var(--touch-min);
    border: 0;
    border-radius: var(--radius-pill);
    background: none;
    display: grid;
    place-items: center;
  }

  .icon {
    display: block;
    width: 22px;
    height: 22px;
  }

  .icon :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  button:active {
    opacity: 0.6;
  }

  /* Large text: the thumbnail goes, so the time still fits. */
  @media (max-width: 360px) {
    .thumb {
      display: none;
    }
  }
</style>
