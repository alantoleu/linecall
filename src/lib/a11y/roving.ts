// Arrow-key moves inside a group of choices (the tab bar, the line picker), like native tabs and radio buttons:
// only the chosen item is a Tab stop, and the arrow keys move between items. No Svelte here, so it can be unit-tested.

/**
 * The item a key moves to, from item `index` of `count`. Right/Down go to the next item, Left/Up to the one before
 * (both wrap around), Home and End to the first and last. Any other key returns null.
 */
export function rovingTarget(index: number, count: number, key: string): number | null {
  if (count <= 0) return null
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (index + 1) % count
    case 'ArrowLeft':
    case 'ArrowUp':
      return (index - 1 + count) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}
