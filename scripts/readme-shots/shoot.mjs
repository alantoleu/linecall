// Takes README screenshots of the real app in headless Chrome (iPhone size, 3x), with an illustrated
// fake camera (fakecourt.js). Dev only: nothing here ships in the app.
// 1. npm run dev   2. node scripts/readme-shots/shoot.mjs <outDir>
// 3. Shrink to 600px for the README: crop.ps1 -In <shot> -Out docs/images/screens/<name>.png -Top 0 -Width 600
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const out = process.argv[2] ?? join(tmpdir(), 'linecall-readme-shots')
mkdirSync(out, { recursive: true })
const URL_ = 'http://localhost:5173/linecall/'
const PORT = 9333
const profile = join(tmpdir(), 'linecall-readme-shots-profile')
rmSync(profile, { recursive: true, force: true })

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let target
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200)
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
    target = list.find((t) => t.type === 'page')
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
})
const send = (method, params = {}) => new Promise((res, rej) => {
  const n = ++id
  pending.set(n, (m) => (m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result)))
  ws.send(JSON.stringify({ id: n, method, params }))
})
const js = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true })
  if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text))
  return r.result.value
}
const click = (label) => js(`(() => {
  const b = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '') === ${JSON.stringify(label)} || b.textContent.trim() === ${JSON.stringify(label)})
  if (!b) throw new Error('no button ' + ${JSON.stringify(label)})
  b.click(); return true })()`)
const shot = async (name) => {
  await sleep(400)
  const { data } = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(out, name + '.png'), Buffer.from(data, 'base64'))
  console.log('saved', name)
}

try {
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }).catch(() => {})
  await send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(join(here, 'fakecourt.js'), 'utf8') })
  await send('Page.navigate', { url: URL_ })
  await sleep(2500)
  await shot('welcome')
  await click('Continue')
  await sleep(1500)
  await click('Sideline')
  await sleep(800)
  await shot('setup')
  await click('Done')
  await sleep(800)
  await click('Start recording')
  await sleep(4000)
  await js('window.__court.pose = 0.4')
  await sleep(600)
  // The app measures fps; take the shot at a moment it reads 60, like on an iPhone.
  const pillText = () => js(`(document.querySelector('[role=status]')?.textContent ?? '').replace(/\\s+/g, ' ')`)
  console.log('pill:', await pillText())
  for (let i = 0; i < 120; i++) {
    const before = await pillText()
    if (/\b60 fps/.test(before)) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' })
      if (/\b60 fps/.test(await pillText())) { writeFileSync(join(out, 'live.png'), Buffer.from(data, 'base64')); console.log('saved live'); break }
    }
    await sleep(150)
  }
  await js('window.__court.pose = 0.5')
  await sleep(2500)
  const saveLabel = await js(`[...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).find(t => /^Save/.test(t))`)
  await click(saveLabel)
  await sleep(4000)
  // Go to a frame near the end, where the ball sits on the line.
  await js(`(() => { const r = document.querySelector('input[type=range][aria-label=Frame]'); r.value = String(Number(r.max) - 20); r.dispatchEvent(new Event('input', { bubbles: true })); return r.max })()`)
  await sleep(1000)
  // Zoom 2.5x around the ball with a wheel event at its spot on screen.
  await js(`(() => {
    const box = document.querySelector('[aria-label^="Replay video"]')
    const r = box.getBoundingClientRect()
    const k = Math.min(r.width / __court.W, r.height / __court.H)
    const x = r.left + (r.width - __court.W * k) / 2 + __court.bounce.x * k
    const y = r.top + (r.height - __court.H * k) / 2 + __court.bounce.y * k
    box.dispatchEvent(new WheelEvent('wheel', { deltaY: -300 * Math.log(2.5), clientX: x, clientY: y, bubbles: true, cancelable: true }))
    return [x, y]
  })()`).then((p) => console.log('zoom at', p))
  await sleep(600)
  await click('Mark bounce')
  await click('Call: In')
  await click('Keep in Clips')
  await sleep(800)
  await shot('replay')
  // A second clip, clearly Out, so the list has more than one.
  await click('Back to Live')
  await sleep(1000)
  // Start the buffer over, so this clip is short too.
  await click('Pause')
  await sleep(500)
  await js(`[...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).join(' | ')`).then(console.log)
  const discard = await js(`[...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).find(t => /^Discard/.test(t))`)
  await click(discard)
  await sleep(800)
  await click('Resume recording').catch(() => click('Start recording'))
  await sleep(4000)
  await js('window.__court.pose = 0.5; window.__court.shift = 70')
  await sleep(2500)
  await click(saveLabel)
  await sleep(4000)
  await js(`(() => { const r = document.querySelector('input[type=range][aria-label=Frame]'); r.value = String(Number(r.max) - 20); r.dispatchEvent(new Event('input', { bubbles: true })) })()`)
  await sleep(600)
  await click('Mark bounce')
  await click('Call: Out')
  await click('Keep in Clips')
  await sleep(800)
  await click('Clips')
  await sleep(1500)
  await shot('clips')
} catch (e) {
  console.error(e.message)
  await shot('error')
} finally {
  ws.close()
  chrome.kill()
}
