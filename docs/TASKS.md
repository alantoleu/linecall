# Tasks: Linecall (web app)

Work one phase at a time. Tick a box only after it's done **and checked**. Phone checks must be done on a real phone by Alan.

## Phase 0: Setup and empty app online
- [x] Windows tools checked: Node.js LTS, Git, GitHub CLI logged in as `alantoleu`, git name/email set
- [x] GitHub repo `alantoleu/linecall` created (public, MIT), **with Alan's approval**
- [x] Vite + Svelte 5 + TypeScript app scaffolded without overwriting docs
- [x] `tokens.css` with the 4 colors, Plus Jakarta Sans (self-hosted), iOS type scale, dark-only; viewport + safe areas
- [x] Tab bar with 4 placeholder screens (Setup · Live · Replay · Clips) and Heroicons (+ LICENSE)
- [x] Vitest set up with one passing test; `npm run build` passes
- [x] GitHub Actions: CI (typecheck, test, build) + deploy to GitHub Pages (`base: '/linecall/'`)
- [x] CLAUDE.md "Commands" section filled in with real commands

**Done when:** `https://alantoleu.github.io/linecall/` opens on Alan's iPhone and one Android phone and shows the tab bar in the right colors.

**Status (Dec 12, 2026):** ✅ iPhone (Safari) checked by Alan: all 4 tabs, font and icons OK. ⏳ Android not tested yet.

## Phase 1: Camera spike (GO / NO-GO)
Build the smallest possible test. It doesn't need to look good.
- [ ] Local phone testing works (basic-ssl on Wi-Fi, or Cloudflare tunnel)
- [ ] Live preview from the back camera, no audio
- [ ] On-screen readout: requested vs. actual fps and resolution, frames encoded, frames dropped, encoder queue, buffer seconds, memory estimate
- [ ] Frame source (MediaStreamTrackProcessor, fallback rVFC) → VideoEncoder (H.264)
- [x] Ring buffer (unit-tested) keeping ~24 s
- [ ] Save → MP4 via Mediabunny → plays in a `<video>` at 0.25x
- [ ] Try 1280×720 and 1920×1080; record results in `docs/RESEARCH.md`

**Status (Dec 12, 2026):** Test screen built on the Live tab (`npm run dev:phone`). Checked on the PC only: unit tests pass, and a fake camera in desktop Chromium recorded, saved a 20 s MP4 and played it at 0.25x. ⏳ Not tested on a phone yet.

**GO if all of these are true on Alan's iPhone:**
- 10 minutes of recording
- measured ≥55 fps at ≥720p
- under 1% dropped frames
- the saved clip plays smoothly at 0.25x
- memory is stable
- the phone is warm but not overheating

**NO-GO →** stop and discuss: lower resolution/fps, or move to a native app (Expo/React Native or a Mac).

## Phase 2: Replay tools
- [ ] Replay screen opens the newest clip automatically after Save
- [ ] Speeds 1x / 0.5x / 0.25x; play/pause; scrubber
- [ ] Frame step back/forward (accurate on iPhone; WebCodecs fallback if needed)
- [ ] Pinch zoom and pan 1–6x; double-tap reset
- [ ] Mark bounce + Jump to mark (seek + 2x zoom)
- [ ] Call buttons In / Out / Replay, saved with the clip

**Done when:** Alan can find the exact bounce frame of a real ball and zoom in on it, on his iPhone.

## Phase 3: Clips and sharing
- [ ] ClipStore in IndexedDB (save, list, get, delete) with tests
- [ ] Clips list: thumbnail, time, line label, call tag; delete with confirmation
- [ ] Share via share sheet (iPhone: "Save Video" to Photos); download fallback
- [ ] `navigator.storage.persist()` request + storage used/free display

**Done when:** a clip saved yesterday is still there today, and Alan can save it to Photos.

## Phase 4: Court-ready
- [ ] Setup screen: line picker, framing guide, checklist
- [ ] Wake lock (screen stays on); re-request on return
- [ ] Interruptions: lock screen / app switch → "Recording paused. Tap to resume."
- [ ] Health monitor: auto-lower resolution if frames drop; heat/battery tips
- [ ] Keyboard Save trigger; **test with a real Bluetooth page-turner remote** and record the result
- [ ] PWA: manifest, icons, service worker, offline; install tip card

**Done when:** a 45-minute real session runs with the phone on the fence and no surprises.

## Phase 5: Polish
- [ ] Accessibility pass (labels, focus, text scaling, contrast)
- [ ] App icon (all sizes, maskable)
- [ ] Empty states and first-run welcome
- [ ] Privacy note in the app ("Video never leaves your phone")
- [ ] README: real screenshots + 10–20 s demo GIF

## Phase 6: Friend test
- [ ] Run `docs/FRIEND-TEST.md` with 4–8 friends
- [ ] Log issues with the label `friend-test`; fix the top 3

## Backlog (not v1)
- Automatic bounce detection (vision)
- Second phone for another angle
- Session highlight reel
- Tennis and padel line presets
- Native iOS app (if a Mac becomes available) for 120 fps and Apple Watch
