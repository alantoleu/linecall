// Motion that runs in JavaScript (Svelte transitions, the sheet drag) has to check Reduce Motion itself:
// the CSS rule in tokens.css only reaches CSS animations and transitions.

type MediaQuery = (query: string) => { matches: boolean }

const query = '(prefers-reduced-motion: reduce)'

/** True when the phone asks for less motion (iPhone: Settings > Accessibility > Motion > Reduce Motion). */
export function reducedMotion(match: MediaQuery | undefined = globalThis.matchMedia?.bind(globalThis)): boolean {
  return !!match?.(query).matches
}

/** The duration to use: `ms`, or 0 with Reduce Motion on. */
export function duration(ms: number, match?: MediaQuery): number {
  return reducedMotion(match) ? 0 : ms
}

/**
 * Svelte transition: the element fades and folds to zero height, so what is below slides up into its place.
 * Used when a clip is deleted.
 */
export function collapse(node: HTMLElement, { ms = 250 }: { ms?: number } = {}) {
  const height = node.offsetHeight
  return {
    duration: duration(ms),
    // ease-out, like the rest of the app
    easing: (t: number) => 1 - Math.pow(1 - t, 3),
    css: (t: number) => `height: ${t * height}px; opacity: ${t}; overflow: hidden;`,
  }
}
