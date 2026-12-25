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
- [x] Local phone testing works (basic-ssl on Wi-Fi, or Cloudflare tunnel)
- [x] Live preview from the back camera, no audio
- [x] On-screen readout: requested vs. actual fps and resolution, frames encoded, frames dropped, encoder queue, buffer seconds, memory estimate
- [x] Frame source (MediaStreamTrackProcessor, fallback rVFC) → VideoEncoder (H.264)
- [x] Ring buffer (unit-tested) keeping ~24 s
- [x] Save → MP4 via Mediabunny → plays in a `<video>` at 0.25x
- [x] Try 1920×1080 and record results in `docs/RESEARCH.md` (720p not needed: 1080p passed)

**Status (Dec 12, 2026): ✅ GO on Alan's iPhone.** 1080p at 60 fps for 16 min: 0.00% dropped until Save, 58 lowest fps, buffer steady at about 24 s / 28 MB, Save in under 0.1 s. Clip upright and OK at 0.25x. Phone slightly warm. See `docs/RESEARCH.md`. Android not tested.

**GO if all of these are true on Alan's iPhone:**
- 10 minutes of recording
- measured ≥55 fps at ≥720p
- under 1% dropped frames
- the saved clip plays smoothly at 0.25x
- memory is stable
- the phone is warm but not overheating

**NO-GO →** stop and discuss: lower resolution/fps, or move to a native app (Expo/React Native or a Mac).

## Phase 2: Replay tools
- [x] Replay screen opens the newest clip automatically after Save
- [x] Speeds 1x / 0.5x / 0.25x; play/pause; scrubber
- [x] Frame step back/forward (accurate on iPhone; WebCodecs fallback if needed)
- [x] Pinch zoom and pan 1–6x; double-tap reset
- [x] Mark bounce + Jump to mark (seek + 2x zoom)
- [x] Call buttons In / Out / Replay, saved with the clip

**Done when:** Alan can find the exact bounce frame of a real ball and zoom in on it, on his iPhone.

**Status (Dec 12, 2026): ✅ Done on Alan's iPhone.** All steps worked: auto-open, exact frame steps, pinch zoom, mark + jump, calls, Live keeps recording, heat OK. Alan's feedback, fixed after: the Replay screen now fits above the tab bar (no scrolling to reach In / Out), and the page never bounces on scroll or drag (✅ rechecked on iPhone). Notes:
- Frame steps use each frame's real timestamp (sent from the capture worker), not 1/fps, so they don't drift. WebCodecs fallback only if the iPhone steps wrong.
- Live stays running while you watch a replay (Save never stops recording).
- Playback opens 5 s before the end, at 0.25x.
- The control bar sits below the video on a solid fill, not glass (glass is only for over video). Only the zoom badge is glass.
- Call and mark live in memory until Phase 3 saves clips to IndexedDB.

## Phase 3: Clips and sharing
- [x] ClipStore in IndexedDB (save, list, get, delete) with tests
- [x] Replay: Keep button stores the clip; only kept clips are saved (Alan chose Keep, Dec 12). ✅ iPhone, Dec 12–13.
- [x] Replay: Share / Save to Photos button for the clip on screen (Alan, Dec 12). ✅ iPhone, Dec 12.
- [x] Clips list: thumbnail, time, call tag; delete with confirmation. Grouped by day. ✅ iPhone, Dec 12. Line label moves to Phase 4 (needs the Setup line picker).
- [x] Share via share sheet (iPhone: "Save Video" to Photos); download fallback. ✅ iPhone, Dec 12–13 (download fallback not phone-tested).
- [x] Live shows the camera before recording; Start begins keeping 20 s; Stop keeps the preview (Alan, Dec 12). Built Dec 12, ✅ Alan checked on iPhone, Dec 12, incl. Live filling the box and the shrink-then-snap fix (preview hidden until its size settles).
- [ ] Replay: double-tap fills the box (fit by default); dragging stops at the picture edge. Live fills the box (Alan, Dec 12). Built Dec 12, needs phone test.
- [ ] The page never zooms with a pinch or double-tap, like a native app; only the Replay video zooms (Alan, Dec 12). Built Dec 12, needs phone test.
- [ ] Deleting a clip in Clips also clears it from Replay (Alan, Dec 12). Built Dec 12.
- [ ] `navigator.storage.persist()` request + storage used/free display. Built Dec 12 (asks on first Keep; shows space used). Needs phone test.

**Done when:** a clip saved yesterday is still there today, and Alan can save it to Photos.

✅ **Phase 3 done, Dec 13.** On the live site, Alan kept a clip, closed Safari, locked the phone, reopened the app: the clip was in Clips and saved to Photos. Not covered yet: Safari can clear site data after 7 days without a visit; Home Screen install (Phase 4) is the protection. Unticked items above are built and shipped but not yet confirmed on iPhone.

## Phase 3.5: Top bar (Alan, Dec 13)
- [x] "Linecall" top bar with the app icon mark, hairline at the bottom, hidden sideways. Alan picked the look from screenshots, Dec 13. Needs a look on iPhone (safe area under the notch / Dynamic Island).

## Phase 4: Court-ready
- [ ] Setup: line picker, framing guide, where to mount
  - Dec 15 (Alan asked for research, then left the pick to Claude): Setup is a **sheet over Live**, not a tab. Tabs are now Live · Replay · Clips and the app opens on Live. Why: Apple's HIG keeps tabs for the sections people use most, NN/g says sheets suit short tasks that need the background in view, and framing must be checked on the live camera. Built on branch `phase-4-setup`, PC-checked with a fake camera. Needs phone test.
  - Sheet: line picker (Sideline / Baseline / Kitchen line, remembered), a court seen from above with the line in Accent and the phone on the fence, one mount tip, Done. Opens by itself until a line is picked; the line pill on Live ("Baseline ▾") opens it again.
  - Live, while not recording: dashed guide line down the middle and "Put the baseline on the guide".
  - The old checklist moved to where each item matters: camera errors on Live, wake lock is automatic, battery and heat tips go to the health monitor, Add to Home Screen goes to the PWA install card.
- [ ] Clips rows show the line label once the line picker exists (moved from Phase 3). Built Dec 13 (new clips only). Needs phone test.
- [ ] Top bar stays put when Setup/Clips scroll (Alan's screenshots, Dec 15): long screens scroll inside their own box (`.scroll-screen`). Needs phone test.
- [ ] Landscape (phone sideways): Live and Replay get a side-by-side layout, and clips record the right way up. Many players film sideways (Alan, Dec 12)
  - Layout built early on branch `live-screen-redesign`. ✅ Alan: looks right on iPhone, Dec 12. Not ticked: test a sideways clip with the phone turned both ways (left and right).
- [ ] Wake lock (screen stays on); re-request on return. Already built in Phase 2 (`src/lib/device/wakeLock.ts`, on while recording). Needs the 45-minute phone test.
- [x] Interruptions: lock screen / app switch → "Recording paused. Tap to resume." ✅ Alan ran the pause / lock / resume steps on iPhone, Dec 15. Not covered: a phone call during recording.
  - Built Dec 15 (branch `phase-4-setup`): leaving the app pauses; back on Live the pill says "Paused when you left the app", Save still saves the 20 s before you left, and Resume recording starts again. PC-checked with a fake camera and a simulated app switch. Needs phone test (lock screen, app switch, phone call).
- [x] Pause instead of Stop: pausing keeps the last 20 s so you can still Save; Save never stops recording (Alan's feedback, Dec 12). ✅ iPhone, Dec 15.
  - Discard while paused (Alan asked, Dec 15): "Discard last 60 s" clears the kept video. ✅ Alan saw it on iPhone, Dec 15.
  - Built Dec 15: Stop is now Pause. The capture worker already kept its buffer after stopping, so Save works while paused; the clip's turn is remembered at pause time so it stays upright even with the camera off. PC-checked. Needs phone test, incl. a portrait clip saved after locking the phone.
- [ ] Live screen for players: no test stats, no resolution picker (auto 1080p, drop to 720p if frames drop); test stats move to a hidden debug view
  - Built early, Dec 12 (Alan's call-outs), branch `live-screen-redesign`: big Save with Stop stacked under it, glass "Keeping last 20 s" label, auto 1080p with 720p fallback at start, test numbers only with `?debug`. ✅ Alan checked on iPhone, Dec 12 (incl. the preview-shrink fix). Dropping to 720p while recording stays with the health monitor task.
- [x] Keep 60 s instead of 20 s (Alan, Dec 15): players finish the rally and argue before anyone taps Save. ✅ iPhone, Dec 15 (Alan: works as described). Still to watch in the 45-minute session: memory, heat, Save speed.
- [x] Replay finds the moment in a 60 s clip: filmstrip of 10 pictures behind the scrubber (Accent bar handle) and −5 s / +5 s buttons (Alan, Dec 15). ✅ iPhone, Dec 15.
- [x] Spacing pass (Alan, Dec 15): five spacing rules in `tokens.css` (`--gap-*`) applied on every screen; install tip and Clips spacing opened up; Setup sheet's X no longer shows a focus ring on open. PC-checked at 390×844, 375×667 and sideways (Replay still fits with no scrolling). Needs a look on iPhone.
- [ ] Health monitor: auto-lower resolution if frames drop; heat/battery tips
  - Built Dec 15 on branch `phase-4-health` (on top of `phase-4-setup`): if frames stay under 85% of the camera's rate for 10 s, or the encoder keeps skipping frames, a glass tip says "Frames are dropping. Shade the phone from the sun, or let it cool. Pause, then Resume, to switch to 720p." The next camera start (Resume, or reopening) uses 720p for 3 hours. It never switches mid-recording, because that would throw away the kept video. PC-checked with a faked 60 fps camera that delivers 20. Needs phone test.
  - No battery tip on iPhone: Safari has no battery API (see RESEARCH.md). Battery and heat advice is in the tip above.
- [ ] Keyboard Save trigger; **test with a real Bluetooth page-turner remote** and record the result
  - Built Dec 15 on `phase-4-health`: on Live, while recording or paused, Page Down / Page Up, arrow keys, Space and Enter save (held keys and shortcuts are ignored; a focused Pause button can't steal the press). PC-checked with simulated key presses. **Real remote not tested: Alan has none yet (Dec 15).**
  - Buy a **page-turner** (sends Page Down or arrow keys), not a camera shutter remote: shutter remotes usually send Volume Up, and we found no evidence that iPhone Safari passes volume keys to web pages (not verified).
- [x] PWA: manifest, icons, service worker, offline; install tip card. ✅ iPhone, Dec 15 (Alan): added to the Home Screen from the live site, opened and worked in airplane mode. His Safari had Share in the toolbar (no •••), then View More → Add to Home Screen, so the tip's steps now cover both layouts.
  - Dec 15, branch `phase-4-pwa`: install tip card on Clips (iPhone steps, Android Install button, X hides it) and the 192 px icon link are built and PC-checked. Alan OK'd vite-plugin-pwa (Dec 15). Manifest (Corner icons, standalone, Ink colors) and service worker added. PC-checked: service worker active; offline reload opens the app, and the camera, recording and Save work offline. Needs phone test on the live site (the self-signed dev certificate may block service workers): Add to Home Screen shows the Corner icon, opens full screen, camera works there, opens in airplane mode.
  - Also add `<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">` so Safari's Share sheet preview uses the big icon instead of the small favicon on a white tile (Alan saw this Dec 14). Not verified: check on iPhone after.
- [ ] Android version of the install tip (Alan, Dec 24): the card talked about Safari on Android too. Now Android has its own reason and an "Install app" button, or three steps when the browser offers no install prompt: one set for Chrome, one for Samsung Internet (Alan asked). Branch `android-install-tip`. PC-checked with a simulated Android phone. **Needs a check on a real Galaxy phone (both browsers) or another Android phone (Chrome).**

**45-minute session:** postponed by Alan (Dec 15), to do later on a real court.

**Done when:** a 45-minute real session runs with the phone on the fence and no surprises.

## Phase 5: Polish
- [x] Accessibility pass (labels, focus, text scaling, contrast). PR 13, merged Dec 15. Alan checked VoiceOver and the largest Text Size on his iPhone (Dec 15). Tab labels stay small on purpose, like iOS.
- [x] App icon (all sizes, maskable): "Corner", Alan picked Dec 13. Favicon and iPhone icon linked in `index.html`; manifest icons wait for the PWA task. Needs a look on iPhone (Add to Home Screen).
- [x] Empty states and first-run welcome. PR 14, merged Dec 15; Alan checked it on his iPhone (Dec 15).
- [x] Privacy note in the app ("Video never leaves your phone"): a row on the welcome screen, plus the Live hint and the Clips footnote (PR 14).
- [x] README: real screenshots + "How it works" illustrations (Alan, Dec 16: illustrations instead of a demo GIF for now; the real GIF moves to LAUNCH.md for after a court day). Strip drawn Dec 16 (branch `readme`). Screens: real app UI with an illustrated camera picture (Alan, Dec 16), made by `scripts/readme-shots/` (headless Chrome + fake camera). Merged Dec 16 (PR #15).
- [x] README in Alan's voice (Alan, Dec 24): a short "Why I built this" in Alan's words, and a Features list without the repeats. Merged Dec 24 (PR #22).
- [x] README wording cleanup (Alan, Dec 24): whole README checked against Wikipedia's "Signs of AI writing". Merged Dec 24 (PR #23).
- [ ] README screens retaken from the current app (Alan, Dec 24): Set up now shows the sheet's drag handle; Live, Replay and Clips look the same apart from the clip times and frame count. The three "How it works" drawings still match, so they stay. Alan is keeping the illustrated court in the README instead of real footage, unless Alan changes that later. The launch demo GIF in LAUNCH.md is now planned the same way. Branch `refresh-readme-screens`. Tick when merged.
- [ ] App wording cleanup (Alan, Dec 24): all app text checked against the same page. Changed: two rows on the welcome screen, the page and link preview descriptions, and the last line of the link preview picture. Branch `app-text-cleanup`. Tick when merged.

- [x] Custom domain **linecall.live** (Alan bought it Dec 16, Squarespace). PR #17, merged Dec 16: Vite `base`, PWA `start_url`/`scope` and links moved from `/linecall/` to `/`. DNS at Squarespace (4 A records + `www` CNAME), domain verified on GitHub, custom domain set in Settings > Pages, HTTPS enforced. ✅ iPhone, Dec 16 (Alan): https://linecall.live opens, camera works and records. The old `alantoleu.github.io/linecall` link redirects in a fresh browser, but a phone that used it before keeps the old offline copy until its Home Screen icon and Safari website data are deleted.
- [ ] Link previews and browser text (Alan, Dec 16): longer page title and description (what Safari shows while typing the address), Open Graph and X card tags so a shared link shows the `social-preview.png` card, `apple-mobile-web-app-title` so the Home Screen name stays "Linecall". Branch `link-previews`; check, tests and build pass. Icons were already complete (favicon, 192 px icon, iPhone icon, manifest). Needs a check after deploy: send the link in Messages; Messages caches old previews, so test in a new chat.
- [ ] Feels instant (Alan, Dec 17), branch `feel-instant`: Save shows "Saved" the moment you tap (no dimmed "Saving…"); Keep shows "Kept" at once; Delete removes just that card at once; In/Out/Replay and the bounce mark undo themselves with a note if saving fails (before, a failure was silent). Gray pulsing skeletons for the Clips list, thumbnails and the Replay filmstrip, the same size as the real content. Check, tests and build pass; PC-checked in headless Chrome with a fake camera and IndexedDB slowed down. **Needs phone test:** how Save feels with a 60 s clip, and Keep/Delete with a big clip.
- [ ] Feel smooth and alive (Alan, Dec 17), branch `feel-smooth`. Fixes the blinks Alan saw: tabs are now built once and kept (no reload of the replay video, filmstrip or thumbnails when switching), and switching tabs cross-fades instead of flashing. Live: the pills and guide fade in together with the camera picture. Setup sheet: grabber, drag down to close (springs back on a short drag), slides down on X / Done / tap above / Escape. Subtle motion: button press, tab icon pop, verdict and Keep pop, fade-ins, deleted clip folds away. All off with Reduce Motion. Check, tests and build pass; PC-checked in headless Chrome by recording every painted frame (fake camera, touch drags, Reduce Motion on, 375 px). **Needs phone test:** feel of every animation, the sheet drag with a real finger, and whether the blinks are gone on iPhone.
  - Not changed: Live still waits about 0.5 s for the camera picture to settle before showing it (the fix for iPhone drawing the preview small, Dec 12). Could be shortened after a phone test.
  - Not changed: Delete still asks with the browser's confirm box, which may cause its own flash on iPhone. An iOS-style action sheet would fix it (backlog idea).

## Phase 6: Friend test
- [ ] Run `docs/FRIEND-TEST.md` with 4–8 friends
- [ ] Log issues with the label `friend-test`; fix the top 3

## Backlog (not v1)
- Desktop / tournament organizer experience (Alan, Dec 15): organizers on laptops with a USB or built-in camera. After the friend test; needs research first (who runs it, which cameras, how a laptop watches a line). Until then, desktop shows the phone layout in a column with a "Made for phones" note.
- Whole-game recording for review after play (about 3 GB per 45 min at 1080p60; the Camera app already does it). Considered Dec 15, not v1.
- Automatic bounce detection (vision)
- Second phone for another angle
- Session highlight reel
- Tennis and padel line presets
- Native iOS app (if a Mac becomes available) for 120 fps and Apple Watch
