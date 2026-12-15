# Product Requirements: Linecall (working name)

Status: draft v2.1 (web app), December 12, 2026. Owner: Alan.
Changed from v1: native iOS app → **web app (PWA)** because development happens on a Windows PC. See `docs/RESEARCH.md` → "Pivot to web app".
Changed Dec 12: Plus Jakarta Sans (self-hosted) and Heroicons replace the system font and Phosphor icons. See `docs/RESEARCH.md` → "Key decisions".

## 1. Overview

Linecall is a free, open-source **web app** that settles pickleball line calls among friends. Open it in the phone's browser and set the phone on the fence. It records nonstop but keeps only the last ~60 seconds (was 20 s; Alan, Dec 15). After a close call, a player taps Save. Then everyone reviews the bounce in slow motion, frame by frame, zoomed in on the line.

**One sentence:** Settle the line call in ten seconds.

**Platforms:** iPhone (Safari) first, Android (Chrome) at the same time. It's one codebase, opened from a link, with no App Store.

## 2. Target audience

- **Primary:** Alan and his pickleball friends (competitive rec and semi-pro amateur players) who argue about close calls.
- **Secondary:** any rec or competitive pickleball group with a phone and a fence. Later: tennis and padel players.

## 3. Problem

Close line calls cause arguments and slow down games. In rec play, the receiving team calls the lines, and nobody can check. The replay apps that exist fall short:
- some are expensive subscriptions (SwingVision paid plans are $95.99–$299.99/year)
- some are generic (ReplayNow)
- some have few line-call tools
- all require installing an app

See `docs/RESEARCH.md`.

## 4. Differentiation

| | Linecall | Typical alternatives |
|---|---|---|
| Price | Free, open source, no subscription | Subscriptions or paid unlocks |
| Getting it | **Open a link.** Works on iPhone and Android. | App Store install, often one platform |
| Line-call tools | Slow motion, frame step, bounce marker, pinch zoom, In/Out/Replay call | Generic playback or AI calls of mixed accuracy |
| Privacy | Video never leaves the phone; no account | Accounts, analytics, cloud |
| Design | Native-feeling, 4-color dark UI | Varies |

## 5. MVP scope

### In v1
1. **Setup:** a sheet over Live (Dec 15). Pick which line the camera faces (label only: sideline, baseline or kitchen line) and see on a court diagram where to mount the phone. Live shows a framing guide line before recording. Tips (battery, heat, Add to Home Screen) appear where they matter, not as a checklist.
2. **Live recording:** a rolling buffer keeps the last ~60 s. Target is 60 fps at 720p or higher (measured on the device, not assumed). The screen stays awake, and a recording indicator is always visible.
3. **Save replay:** a big on-screen button saves the last ~60 s as a clip without stopping recording. A Bluetooth remote trigger is included if Phase 4 testing confirms it works (see F11).
4. **Replay:**
   - play/pause and speeds 1x / 0.5x / 0.25x
   - frame step back/forward and a scrubber
   - pinch zoom and pan up to 6x
   - "Mark bounce" and "Jump to mark"
5. **Call:** In / Out / Replay the point, stored with the clip.
6. **Clips:** a list of saved clips showing time, line label and call. Clips can be deleted and shared through the phone's share sheet, which is how users save to Photos.
7. **Installable:** "Add to Home Screen" on iPhone and "Install app" on Android. The app works offline after the first load.
8. **Privacy:** all processing happens on the device. No accounts, analytics or uploads. The only network use is loading the app itself.

### Later (post-launch)
See the Backlog in `docs/TASKS.md`. New ideas go there.

### Out of scope
- Official or automatic line calling, AI judging
- Accounts, cloud sync, social feeds
- Scoring, stats, ratings
- Paid features of any kind
- Apple Watch (not possible from a web app)

## 6. Functional requirements

| ID | Requirement |
|---|---|
| F1 | Requests the back camera at 60 fps and 1280×720 or higher, and shows the **actual** fps and resolution the browser delivers |
| F2 | Only the most recent ~60–64 s of encoded video is kept in memory while recording |
| F3 | Saving a clip never interrupts recording |
| F4 | A saved clip is a standard MP4 file containing the ~60 s before the tap |
| F5 | Replay supports 0.25x, 0.5x, 1x, single-frame stepping and scrubbing |
| F6 | Pinch zoom up to 6x with pan; double-tap resets |
| F7 | User can mark the bounce frame; "Jump to mark" seeks to it and zooms 2x |
| F8 | Each clip stores: date/time, fps, resolution, line label, call (none/in/out/replay), bounce mark |
| F9 | Clips can be deleted and shared (share sheet, which on iPhone lets the user "Save Video" to Photos); a download link is the fallback |
| F10 | If the camera stops (app hidden, screen locked, call received), the app shows "Recording paused. Tap to resume." |
| F11 | Keyboard keys (Space, Enter, arrow keys, Page Down) trigger Save, so a Bluetooth page-turner remote can be used. **Must be tested on a real remote.** |
| F12 | Clips are kept in on-device storage (IndexedDB); the app requests persistent storage and tells users to share important clips to Photos |

## 7. Non-functional requirements

- **Browsers:** Safari on iOS 18.4+ (main testing on iOS 26+). Chrome on Android (current version). Note: other iPhone browsers use the same engine as Safari.
- **Performance:** a save finishes in under 3 s and the replay opens right away on a recent phone. No dropped frames during normal recording.
- **Heat and battery:** the app watches for slow encoding or dropped frames and lowers the resolution automatically. Target: 45+ minutes of continuous recording on a charged recent phone (to be measured).
- **Memory:** the rolling buffer stays under ~50 MB, and memory stays stable over 30 minutes.
- **Accessibility:**
  - screen-reader labels on every control
  - text scales with browser settings
  - 44 px+ touch targets
  - respects reduced motion
  - meets WCAG AA contrast
- **Privacy:** no analytics, no third-party requests and no uploads. The camera is used without audio (no microphone).
- **Reliability:** no crash when permissions are denied, storage is full or the camera is interrupted.

## 8. User flows

1. **First visit:** open link → short welcome → "Allow camera" → Live opens with the Setup sheet (choose line, see where to mount) → frame it on the guide → tip: Add to Home Screen → Start.
2. **During play:** Live screen recording → close call → walk over and tap Save (or press the remote) → keep playing.
3. **Review:** Replay opens on the new clip → scrub/step to the bounce → zoom → tap In / Out / Replay → share if wanted → back to Live (recording continues).
4. **After the session:** Clips → share favorites (Save Video to Photos) → delete the rest.

## 9. UI and UX direction

See `docs/DESIGN.md`. In short:
- native-feeling mobile web UI
- Plus Jakarta Sans typeface (self-hosted) with iOS type sizes
- Heroicons
- dark-only, with four colors
- glass-style controls over video
- bottom tab bar: Live · Replay · Clips (Setup is a sheet over Live, Dec 15)


## 10. Acceptance criteria for v1

- [ ] Phase 1 go/no-go passed: measured ≥55 fps at ≥720p on Alan's iPhone (see TASKS.md)
- [ ] On a real iPhone, recording runs 30+ minutes without crashing, overheating badly or growing memory
- [ ] Saved clips contain the ~60 s before the tap, play in the app, and save to Photos through the share sheet
- [ ] Works on at least one Android phone in Chrome
- [ ] Frame stepping and zoom are clear enough to judge a ball on the line
- [ ] Only the four colors are used; icons come from Heroicons only; the UI is dark-only
- [ ] VoiceOver can operate Save, playback controls and call buttons
- [ ] Installable to the Home Screen and opens offline
- [ ] 5+ friends open the link and use it in a real session

## 11. Success metrics

- Used in 3+ real sessions by Alan's group within the first month
- 5+ friends try it; 3+ use it more than once
- Qualitative: "it settled a call" moments; friction notes from tests

## 12. Risks

| Risk | Mitigation |
|---|---|
| iPhone browsers may be limited to 60 fps (unconfirmed reports) | Phase 1 measures it first. 60 fps is still useful; 120 fps would need a native app later |
| Browser encoding is too slow or too hot | Phase 1 go/no-go; automatic resolution fallback |
| Camera stops when the phone locks or the user switches apps | Wake lock; clear "paused" state; quick resume |
| Browser deletes stored clips | Request persistent storage; encourage Add to Home Screen; share important clips to Photos |
| Camera angle can't show the line clearly | Setup guide: mount low, in line with the line; "friendly review, not official" |
| Building video code without engineering experience | Small steps; real-phone checks each phase; Claude Code explains each step |

## 13. License and naming

MIT license. "Linecall" is a working name and has not been checked for trademarks. Decide the final name before posting publicly.

Dependencies:
- **Mediabunny** (MP4 writing) uses MPL-2.0. That license is fine to use in an MIT app. Only changes made to Mediabunny's own files would have to be shared.
- **Heroicons** use MIT.
- **Plus Jakarta Sans** uses the SIL Open Font License 1.1. Bundling it in an MIT app is allowed; the font itself can't be sold on its own.
