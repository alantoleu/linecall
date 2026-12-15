// Chrome (Android, desktop) fires beforeinstallprompt once, early. Keep it so a button can open it later.
// Not in TypeScript's DOM types yet.
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const installPrompt = $state<{ event: InstallPromptEvent | null; installed: boolean }>({ event: null, installed: false })

export function listenForInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // we show our own card instead of Chrome's mini bar
    installPrompt.event = e as InstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    installPrompt.event = null
    installPrompt.installed = true
  })
}

/** Opens Chrome's install dialog. True if the person installed it. */
export async function promptInstall(): Promise<boolean> {
  const e = installPrompt.event
  if (!e) return false
  installPrompt.event = null // a prompt can only be used once
  await e.prompt()
  return (await e.userChoice).outcome === 'accepted'
}
