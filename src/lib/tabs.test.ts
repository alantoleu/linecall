import { describe, expect, it } from 'vitest'
import { DEFAULT_TAB, TABS } from './tabs'

describe('tabs', () => {
  it('has 4 tabs in the order Setup, Live, Replay, Clips', () => {
    expect(TABS.map((t) => t.label)).toEqual(['Setup', 'Live', 'Replay', 'Clips'])
  })

  it('has unique ids and a summary for every tab', () => {
    expect(new Set(TABS.map((t) => t.id)).size).toBe(TABS.length)
    for (const tab of TABS) expect(tab.summary.length).toBeGreaterThan(0)
  })

  it('starts on a tab that exists', () => {
    expect(TABS.some((t) => t.id === DEFAULT_TAB)).toBe(true)
  })
})
