// Bluetooth remotes as a Save button. A page-turner remote acts like a keyboard and sends
// arrow keys or Page Up / Page Down; a keyboard works too. No Svelte here, so it can be unit-tested.

/** Keys that mean "Save" on Live. */
export const SAVE_KEYS: readonly string[] = [' ', 'Enter', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageDown', 'PageUp']

/**
 * True if this key press should save. Held keys repeat; only the first press counts. Modifier shortcuts are left alone.
 * `keyboardFocus`: someone is moving around the app with a keyboard (a control shows its focus ring). Then Enter,
 * Space and the arrows belong to that control (Pause, a tab), not to Save. A remote never moves focus, so it still saves.
 */
export function isSaveKey(
  e: Pick<KeyboardEvent, 'key' | 'repeat' | 'altKey' | 'ctrlKey' | 'metaKey'>,
  keyboardFocus = false,
): boolean {
  if (keyboardFocus || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return false
  return SAVE_KEYS.includes(e.key)
}
