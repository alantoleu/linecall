import { mount } from 'svelte'
import './styles/tokens.css'
import './styles/video.css'
import App from './App.svelte'
import { blockPageZoom } from './lib/device/noPageZoom'
import { listenForInstallPrompt } from './lib/device/installPrompt.svelte'

blockPageZoom()
listenForInstallPrompt()

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
