// The app's main sections, in tab-bar order. Kept free of Svelte so it can be unit-tested.
export type TabId = 'setup' | 'live' | 'replay' | 'clips'

export interface Tab {
  id: TabId
  label: string
  /** One sentence shown on the placeholder screen. */
  summary: string
}

export const TABS: readonly Tab[] = [
  { id: 'setup', label: 'Setup', summary: 'Pick the line your camera faces and line up the shot.' },
  { id: 'live', label: 'Live', summary: 'Keeps the last 20 seconds of video. Tap Save after a close call.' },
  { id: 'replay', label: 'Replay', summary: 'Watch the call in slow motion, frame by frame, zoomed in.' },
  { id: 'clips', label: 'Clips', summary: 'Your saved replays. Share them or delete them.' },
]

export const DEFAULT_TAB: TabId = 'setup'
