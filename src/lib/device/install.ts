// Add to Home Screen. iPhone Safari has no install button for web pages, so we explain the steps;
// Chrome and Samsung Internet on Android usually give us an install prompt we can open from a button.
// When they don't, we explain the steps there too.
// Pure logic, unit-tested.

export type InstallKind = 'installed' | 'ios' | 'prompt' | 'chrome' | 'samsung' | 'other'

export interface InstallEnv {
  userAgent: string
  maxTouchPoints: number
  /** True when opened from the Home Screen. */
  standalone: boolean
  /** True when the browser offered an install prompt (beforeinstallprompt). */
  canPrompt: boolean
}

export function isIos(userAgent: string, maxTouchPoints: number): boolean {
  // iPads say "Macintosh" but have a touch screen.
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
}

/**
 * The two browsers Android phones come with, which install Linecall as a full-screen app: Chrome, and Samsung Internet on Galaxy phones.
 * Null for the rest: Edge, Opera and Firefox may only add a shortcut, and the browser inside another app ("wv") can't install.
 */
export function androidBrowser(userAgent: string): 'chrome' | 'samsung' | null {
  if (!/Android/.test(userAgent) || !/Chrome\//.test(userAgent) || /EdgA|OPR|; wv\)/.test(userAgent)) return null
  return /SamsungBrowser/.test(userAgent) ? 'samsung' : 'chrome' // Samsung Internet's name also says "Chrome"
}

export function installKind(env: InstallEnv): InstallKind {
  if (env.standalone) return 'installed'
  if (isIos(env.userAgent, env.maxTouchPoints)) return 'ios'
  if (env.canPrompt) return 'prompt'
  return androidBrowser(env.userAgent) ?? 'other'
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
