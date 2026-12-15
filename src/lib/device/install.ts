// Add to Home Screen. iPhone Safari has no install button for web pages, so we explain the steps;
// Chrome on Android gives us an install prompt we can open from a button.
// Pure logic, unit-tested.

export type InstallKind = 'installed' | 'ios' | 'prompt' | 'other'

export interface InstallEnv {
  userAgent: string
  maxTouchPoints: number
  /** True when opened from the Home Screen. */
  standalone: boolean
  /** True when Chrome offered an install prompt (beforeinstallprompt). */
  canPrompt: boolean
}

export function isIos(userAgent: string, maxTouchPoints: number): boolean {
  // iPads say "Macintosh" but have a touch screen.
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
}

export function installKind(env: InstallEnv): InstallKind {
  if (env.standalone) return 'installed'
  if (isIos(env.userAgent, env.maxTouchPoints)) return 'ios'
  if (env.canPrompt) return 'prompt'
  return 'other'
}

const HIDE_KEY = 'linecall.installTipHidden'

export function tipHidden(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): boolean {
  try {
    return storage?.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

export function hideTip(storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(HIDE_KEY, '1')
  } catch {
    /* storage blocked: hidden until the app closes */
  }
}
