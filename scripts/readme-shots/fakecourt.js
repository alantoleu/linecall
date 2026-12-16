// Dev-only, for README screenshots. A fake back camera that "films" an illustrated court in the
// 4 app colors: a phone low on the back fence, looking straight down the sideline.
// window.__court.pose = null (ball moving), or a number 0..1 to freeze the ball (0.5 = the bounce).
;(() => {
  const W = 720, H = 1280
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  const INK = '#121314', P = '244,243,239', ACCENT = '#D4F03C'
  const TOP = 330, BOT = H
  const L = { tl: 352, tr: 368, bl: 286, br: 434 } // the sideline: thin far away, wide near the camera
  const depth = (y) => (y - TOP) / (BOT - TOP)
  const lerp = (a, b, t) => a + (b - a) * t
  const leftEdge = (y) => lerp(L.tl, L.bl, depth(y))
  const rightEdge = (y) => lerp(L.tr, L.br, depth(y))
  const BOUNCE_Y = 760
  const ballR = (y) => lerp(5, 40, depth(y))
  const BOUNCE_X = leftEdge(BOUNCE_Y) - ballR(BOUNCE_Y) * 0.55 // just touching the line: In
  const state = { pose: null, shift: 0 }
  const t0 = performance.now()
  function ball(t) {
    const BX = BOUNCE_X - state.shift
    // Comes in from the far left, lands on the edge of the line, bounces on into the court.
    const y = t < 0.5 ? lerp(470, BOUNCE_Y, t / 0.5) : lerp(BOUNCE_Y, 1010, (t - 0.5) / 0.5)
    const x = t < 0.5 ? lerp(110, BX, t / 0.5) : lerp(BX, 600, (t - 0.5) / 0.5)
    const u = t < 0.5 ? 1 - t / 0.5 : (t - 0.5) / 0.5
    const lift = (t < 0.5 ? 300 : 170) * (1 - Math.pow(1 - u, 2)) * (0.3 + depth(y))
    return { x, y, lift, r: ballR(y) }
  }
  function draw() {
    g.fillStyle = INK; g.fillRect(0, 0, W, H)
    // Beyond the net: dark. The net: a band across.
    g.fillStyle = `rgba(${P},0.04)`; g.fillRect(0, 0, W, TOP)
    g.fillStyle = `rgba(${P},0.22)`; g.fillRect(0, TOP - 46, W, 46)
    g.fillStyle = `rgba(${P},0.7)`; g.fillRect(0, TOP - 48, W, 4)
    // Outside the court (left) and the court (right).
    g.fillStyle = `rgba(${P},0.07)`
    g.beginPath(); g.moveTo(0, TOP); g.lineTo(L.tl, TOP); g.lineTo(L.bl, BOT); g.lineTo(0, BOT); g.fill()
    g.fillStyle = `rgba(${P},0.16)`
    g.beginPath(); g.moveTo(L.tr, TOP); g.lineTo(W, TOP); g.lineTo(W, BOT); g.lineTo(L.br, BOT); g.fill()
    // Kitchen line (far) and baseline (near), running into the court.
    for (const [y, th] of [[470, 4], [1180, 30]]) {
      g.fillStyle = `rgba(${P},0.85)`
      g.fillRect(rightEdge(y), y - th / 2, W - rightEdge(y), th)
    }
    // The sideline.
    g.fillStyle = `rgba(${P},0.95)`
    g.beginPath(); g.moveTo(L.tl, TOP); g.lineTo(L.tr, TOP); g.lineTo(L.br, BOT); g.lineTo(L.bl, BOT); g.fill()
    // The ball and its shadow.
    const t = state.pose ?? (((performance.now() - t0) / 2400) % 1)
    const b = ball(t)
    g.fillStyle = 'rgba(18,19,20,0.6)'
    g.beginPath(); g.ellipse(b.x, b.y + b.r * 0.8, b.r * 1.1, b.r * 0.3, 0, 0, Math.PI * 2); g.fill()
    g.fillStyle = ACCENT
    g.beginPath(); g.arc(b.x, b.y - b.lift, b.r, 0, Math.PI * 2); g.fill()
  }
  // Exactly 60 frames a second, so the app measures 60 fps like on an iPhone.
  const stream = c.captureStream(60)
  const track = stream.getVideoTracks()[0]
  let next = performance.now()
  const tick = () => { draw(); next += 1000 / 60; setTimeout(tick, Math.max(0, next - performance.now())) }
  tick()
  window.__court = Object.assign(state, { W, H, bounce: { x: BOUNCE_X, y: BOUNCE_Y } })
  navigator.mediaDevices.getUserMedia = async () => stream
})()
