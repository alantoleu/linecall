<script lang="ts">
  // The court from above: the line to film in Accent, the phone on the fence looking along it.
  import { COURT, highlight, PAD, phoneSpot, SCALE, VIEW } from '../lib/setup/court'
  import { lineLabel, type LineId } from '../lib/setup/line'

  let { line }: { line: LineId } = $props()

  const w = COURT.length * SCALE
  const h = COURT.width * SCALE
  const netX = PAD + (COURT.length / 2) * SCALE
  const k = COURT.kitchen * SCALE
  const mid = PAD + h / 2

  const hl = $derived(highlight(line))
  const phone = $derived(phoneSpot(line))
</script>

<svg viewBox="0 0 {VIEW.width} {VIEW.height}" role="img" aria-label="Court from above. The phone sits on the fence at the end of the {lineLabel(line).toLowerCase()}, looking along it.">
  <g class="lines">
    <rect x={PAD} y={PAD} width={w} height={h} />
    <line x1={netX - k} y1={PAD} x2={netX - k} y2={PAD + h} />
    <line x1={netX + k} y1={PAD} x2={netX + k} y2={PAD + h} />
    <line x1={PAD} y1={mid} x2={netX - k} y2={mid} />
    <line x1={netX + k} y1={mid} x2={PAD + w} y2={mid} />
  </g>
  <line class="net" x1={netX} y1={PAD - 4} x2={netX} y2={PAD + h + 4} />
  <line class="pick" x1={hl.x1} y1={hl.y1} x2={hl.x2} y2={hl.y2} />
  <g transform="translate({phone.x} {phone.y}) rotate({phone.angle})">
    <!-- What the camera sees: a soft wedge along the line. -->
    <path class="view" d="M4 0 L 60 -14 L 60 14 Z" />
    <rect class="phone" x="-4" y="-6" width="8" height="12" rx="2" />
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .lines {
    fill: none;
    stroke: var(--label-secondary);
    stroke-width: 1.5;
  }

  .net {
    stroke: var(--label-tertiary);
    stroke-width: 2;
    stroke-dasharray: 3 3;
  }

  .pick {
    stroke: var(--accent);
    stroke-width: 4;
    stroke-linecap: round;
  }

  .phone {
    fill: var(--paper);
  }

  .view {
    fill: var(--separator);
  }
</style>
