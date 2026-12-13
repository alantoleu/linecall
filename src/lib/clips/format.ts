// Text for the Clips list. No Svelte here, so it can be unit-tested.

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** "7:04 PM", in the phone's language. */
export function clipClock(createdAt: number, locale?: string): string {
  return new Date(createdAt).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })
}

/** "Today", "Yesterday" or "Dec 10" ("Dec 10, 2025" in another year). Used as section headers in Clips. */
export function clipDay(createdAt: number, now = Date.now(), locale?: string): string {
  const d = new Date(createdAt)
  const today = new Date(now)
  const yesterday = new Date(now)
  yesterday.setDate(today.getDate() - 1)
  if (sameDay(d, today)) return 'Today'
  if (sameDay(d, yesterday)) return 'Yesterday'
  return d.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== today.getFullYear() && { year: 'numeric' }),
  })
}

/** "Today, 7:04 PM", "Yesterday, 7:04 PM" or "Dec 10, 7:04 PM". */
export function clipTime(createdAt: number, now = Date.now(), locale?: string): string {
  return `${clipDay(createdAt, now, locale)}, ${clipClock(createdAt, locale)}`
}

/** Splits a newest-first list into days, keeping the order. */
export function groupByDay<T extends { createdAt: number }>(
  clips: T[],
  now = Date.now(),
  locale?: string,
): { day: string; clips: T[] }[] {
  const groups: { day: string; clips: T[] }[] = []
  for (const c of clips) {
    const day = clipDay(c.createdAt, now, locale)
    const last = groups.at(-1)
    if (last?.day === day) last.clips.push(c)
    else groups.push({ day, clips: [c] })
  }
  return groups
}

/** Where the list thumbnail is taken from: the bounce mark, else a few seconds before the end. */
export function thumbTime(durationSeconds: number, bounceTime: number | null): number {
  if (bounceTime != null) return bounceTime
  return Math.max(0, durationSeconds - 5)
}
