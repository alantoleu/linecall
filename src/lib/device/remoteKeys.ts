// Bluetooth remotes as a Save button. A page-turner remote acts like a keyboard and sends
// arrow keys or Page Up / Page Down; a keyboard works too. No Svelte here, so it can be unit-tested.

/** Keys that mean "Save" on Live. */
export const SAVE_KEYS: readonly string[] = [' ', 'Enter', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageDown', 'PageUp']

/** True if this key press should save. Held keys repeat; only the first press counts. Modifier shortcuts are left alone. */
export function isSaveKey(e: Pick<KeyboardEvent, 'key' | 'repeat' | 'altKey' | 'ctrlKey' | 'metaKey'>): boolean {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return false
  return SAVE_KEYS.includes(e.key)
}
