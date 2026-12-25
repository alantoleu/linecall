// Chrome (Android, desktop) and Samsung Internet fire beforeinstallprompt once, early. Keep it so a button can open it later.
// Not in TypeScript's DOM types yet.
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const installPrompt = $state<{ event: InstallPromptEvent | null; installed: boolean }>({ event: null, installed: false })

export function listenForInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // we show our own card instead of the browser's mini bar
    installPrompt.event = e as InstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    installPrompt.event = null
    installPrompt.installed = true
  })
}

let asking = false

/** Opens the browser's install dialog. True if the person installed it. */
export async function promptInstall(): Promise<boolean> {
  const e = installPrompt.event
  if (!e || asking) return false
  asking = true
  try {
    await e.prompt()
    const accepted = (await e.userChoice).outcome === 'accepted'
    if (accepted) installPrompt.installed = true
    return accepted
  } finally {
    // A prompt can only be used once. Cleared after the answer, so the card doesn't change behind the dialog.
    installPrompt.event = null
    asking = false
  }
}
