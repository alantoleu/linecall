// Keeps the screen on while recording, and asks again when the app comes back to the front.

let sentinel: WakeLockSentinel | null = null
let wanted = false

async function request() {
  if (!wanted || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return
  try {
    sentinel = await navigator.wakeLock.request('screen')
    sentinel.addEventListener('release', () => (sentinel = null))
  } catch {
    // Not allowed right now (e.g. low battery mode). Recording still works.
  }
}

function onVisibility() {
  if (document.visibilityState === 'visible' && !sentinel) void request()
}

export function keepScreenOn(): void {
  wanted = true
  document.addEventListener('visibilitychange', onVisibility)
  void request()
}

export function allowScreenOff(): void {
  wanted = false
  document.removeEventListener('visibilitychange', onVisibility)
  void sentinel?.release()
  sentinel = null
}

export function isScreenKeptOn(): boolean {
  return sentinel !== null && !sentinel.released
}
