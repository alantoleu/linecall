# Research and Decision Log

How we got here, so future sessions don't repeat work. Research done December 4–11, 2026.

## Why this project

Alan wanted a first open-source project he personally cares about, simple enough to build with Claude Code, mobile-first, that his pickleball friends will actually use. After exploring ~25 ideas, he chose instant replay for line calls:

> "Even though others have done it, I feel like we can do it better. I don't care if it has been done; I want to do it for myself and my friends."

Success = Alan's group uses it in real sessions. GitHub stars are a bonus.

## Key decisions (December 11, 2026)

| Decision | Choice | Why |
|---|---|---|
| Main job | Line calls first (not highlights) | Clear, frequent moment; strongest "better" angle |
| Save trigger | Walk over and tap the phone; Bluetooth page-turner remote (to test) | Apple Watch isn't possible from a web app |
| Platform | ~~Native iPhone app~~ → **Web app (PWA)**, iPhone + Android | Changed Dec 11: Alan develops on Windows (see "Pivot to web app") |
| Distribution | ~~TestFlight~~ → **a link** (GitHub Pages); code on GitHub (MIT) | No Mac, no $99, friends just open a link |
| Design | Native *feel*: iOS patterns, glass-style controls; ~~system font, Phosphor icons~~ → Plus Jakarta Sans + Heroicons (Dec 12) (SF Symbols aren't licensed for web) | Alan wants it to look as iOS as possible |
| Colors | 4 colors, dark-only: #121314, #F4F3EF, #D4F03C, #FF453A | Alan wants 3–4 colors; yellow fails on light backgrounds, so dark-only |
| Working name | Linecall | Descriptive; not trademark-checked |
| Design system (Dec 12) | **Apple iOS HIG** type styles, spacing and sizes. **Material Design considered and rejected.** | Main users are on iPhone, and Material feels like Android there. Roboto would need a bundled font or a Google Fonts request (breaks privacy). Google's Material Web library is in maintenance mode since June 2024 (https://github.com/material-components/material-web/discussions/5642). SF Pro can't be embedded on the web (license). |
| Font and icons (Dec 12) | **Plus Jakarta Sans** (self-hosted) + **Heroicons** | Alan picked them from a side-by-side preview (https://claude.ai/artifact/XoqEhbqCwsd63gVsZR2wYU) over the system font, Inter, Phosphor, Lucide and Tabler. Trade-off: less iOS-native than SF, but the same brand look on every phone and on the PC. Font costs ~49 KB (latin + latin-ext), cached for offline. Heroicons has no Bluetooth or thermometer icon, so we use `signal` and `fire`. |

## Pivot to web app (December 11, 2026)

Alan develops on a **Windows PC**, and native iOS apps need Xcode, which only runs on a Mac. We compared:
- buying a Mac
- renting a cloud Mac
- building on GitHub's Mac servers
- React Native/Expo with cloud builds
- a web app

**Chosen: web app.** Why:
- Alan can build and test it fully on Windows.
- It works on iPhone and Android from day one.
- It's free, with no $99 and no TestFlight.
- Friends just open a link.
- A "Try it now" link is better for GitHub.

**What we give up:**
- the Apple Watch trigger
- probably 120 fps
- SF Symbols

**Fallback:** if the Phase 1 camera test fails (see TASKS.md), reconsider Expo/React Native or a Mac.

### Browser facts checked (December 11, 2026)

| Fact | Source |
|---|---|
| WebCodecs fully supported in Safari iOS 26+; VideoEncoder on iOS 16.4+ (16.4–18.7 marked partial on the WebCodecs page) | https://caniuse.com/webcodecs, https://caniuse.com/mdn-api_videoencoder |
| VideoFrame on Safari iOS 16.4+ | https://caniuse.com/mdn-api_videoframe |
| MediaStreamTrackProcessor on Safari iOS 18+ | https://caniuse.com/mdn-api_mediastreamtrackprocessor |
| requestVideoFrameCallback on Safari iOS 15.4+ | https://caniuse.com/mdn-api_htmlvideoelement_requestvideoframecallback |
| Screen Wake Lock works in Home Screen web apps from iOS 18.4 | https://bugs.webkit.org/show_bug.cgi?id=254545 |
| Sharing files via navigator.share on Safari iOS 14+ | https://caniuse.com/mdn-api_navigator_canshare_data_files_parameter |
| iPhone browser camera may be capped at 60 fps (user reports, not official) | https://www2.webkit.org/show_bug.cgi?id=272393 |
| Storage: persist() granted by heuristics such as Home Screen use (Safari 17+); Safari may delete script data for sites unused for 7 days | https://webkit.org/?p=14403, https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria |
| Chrome on Android: the menu item is now "Install and create shortcut", then Install (checked Dec 24, 2026). It was "Add to Home screen" before, and the new name is still rolling out | https://support.google.com/chrome/answer/9658361, https://piunikaweb.com/2026/07/09/chrome-android-menu-redesign-back-button/ |
| Samsung Internet: menu → Add page to → Home screen → Add (Dec 2026 guide; no current Samsung page found) | https://thedroidguy.com/add-website-shortcut-phone-home-screen-iphone-android-1309968 |
| Samsung Internet has the install prompt (8.0+) and the video encoder Linecall needs (17.0+); Firefox for Android has neither. Not tested on a real phone | https://github.com/mdn/browser-compat-data |
| Chrome, and Samsung Internet on Samsung phones, install web apps as real apps; Firefox, Edge and Opera only add shortcuts | https://web.dev/learn/pwa/installation |
| Chrome clears site data only when space runs low, least recently used first; an installed site is more likely to get persistent storage | https://web.dev/articles/persistent-storage |
| Mediabunny: MPL-2.0, writes MP4 in the browser; mp4-muxer is deprecated in its favor | https://github.com/Vanilagy/mediabunny, https://github.com/Vanilagy/mp4-muxer |
| Phosphor icons: MIT (no longer used) | https://raw.githubusercontent.com/phosphor-icons/core/main/README.md |
| Heroicons: MIT | https://github.com/tailwindlabs/heroicons/blob/master/LICENSE |
| Plus Jakarta Sans: SIL OFL 1.1 | https://github.com/tokotype/PlusJakartaSans/blob/master/OFL.txt |
| Claude Code on Windows 10 1809+; Git for Windows recommended | https://code.claude.com/docs/en/setup |
| Cloudflare Quick Tunnels: free, no account, testing only | https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/ |
| Vite GitHub Pages deploy: set `base` to `'/<REPO>/'` | https://vite.dev/guide/static-deploy |

### Phase 1 results

| Date | Phone | iOS/Android | Requested | Actual fps | Resolution | Dropped % | Heat after 10 min | Go? |
|---|---|---|---|---|---|---|---|---|
| Dec 12, 2026 | Alan's iPhone (model ?) | iOS (version ?) | 1920×1080 @ 60 | 60.0 avg, 58 lowest second (first 16:42) | 1920×1080 | 0.00% for 16:42 | Slightly warm | **GO** (slightly warm; 0.25x OK per Alan) |

Notes from run 1 (indoors, room scene, from Alan's screenshots):
- Frames read in a worker (`MediaStreamTrackProcessor`), H.264 `avc1.64002a` at 12 Mbps. Encoder queue stayed at 0, and the encoder skipped 0 frames.
- Buffer stayed at about 24 s and 24–29 MB.
- Save took 0.06 s (MP4 build 0.04 s) for a 20.6 s, 19.6 MB clip.
- **After Save, the camera started missing frames:** 196 by 16:48 and 374 by 16:57 (0.61%), with one second at only 6 fps. Likely causes are playing the 1080p clip during recording, or iOS screenshots. Not confirmed yet.
- **Bug:** the saved clip played sideways when the phone was upright. The fix writes a 90° rotation into the MP4. Needs a phone test.
- 720p is not tested yet.

Run 2 (Dec 12, 1:05 at 1080p60, with the rotation fix): 2 frames missing (0.05%), 58 lowest fps, encoder queue 0. The saved clip was **upright** ("turned 90°"): 20.1 s, 1208 frames (about 60 fps), 28.8 MB, saved in 0.08 s. `getSettings()` now reports 1080×1920 (portrait), while the frames are still 1920×1080. The frame loss after Save from run 1 didn't happen in this short run.

## Health monitor facts (checked December 15, 2026)

- **No battery reading on iPhone:** Safari on iOS has never supported `navigator.getBattery` (caniuse lists no supported version through 26.5): https://caniuse.com/mdn-api_navigator_getbattery. Chrome on Android supports it.
- **No temperature reading in any browser.** The measured frame rate is the only signal Linecall has for heat or a slow encoder.
- **Low Power Mode:** WebKit caps `requestAnimationFrame` at 30 fps in Low Power Mode (https://bugs.webkit.org/show_bug.cgi?id=196214). We found no source on the camera. **Alan's iPhone test (Dec 15): with Low Power Mode on, Linecall still recorded at 60 fps.** So the health tip doesn't mention Low Power Mode.

## Bluetooth remotes (December 15, 2026)

- Page-turner remotes pair as keyboards and send Page Down / Page Up or arrow keys, which web pages receive as `keydown` events. Linecall treats them as Save.
- Camera shutter remotes usually send Volume Up. We found no evidence that iPhone Safari passes hardware volume keys to web pages; apps that use them are native (e.g. https://npmjs.com/package/@capacitor-community/volume-buttons). A web report on Android found `keydown` never fired for volume-up: https://bugzilla.mozilla.org/show_bug.cgi?id=881071. **Not verified on iPhone: test before recommending a shutter remote.**

## Competitors (App Store / Play listings, December 2026)

| App | What it does | Price | Traction |
|---|---|---|---|
| SwingVision | AI scoring, line calling, Watch challenges with slow-mo | Free tier; paid $95.99–$299.99/yr | 4.7, 5.1K ratings; complaints about AI accuracy and trial billing |
| Pickleball Eye | 45-s rapid replay, AI kitchen alerts | Free; alerts $29.99/yr | Too few ratings to show |
| ReplayNow | Generic "record the last 30 s" | 3 clips free, then $19.99/yr | Too few ratings |
| NetSnap (Android) | Background buffer, clicker/watch trigger, highlights | Pro $4.99/mo | 100+ downloads |
| Capture Pickleball Highlights | Watch-triggered highlights | $4.99 | 5 ratings; last update Feb 2025 |
| Padel X | Record whole game, flag highlights | $9.99 | New; padel only |
| SEND-IT Replays | Club camera clips | Free | Club installs only |

Our angle:
- free and open
- built for line calls: frame step, bounce mark, zoom, call buttons
- **open a link instead of installing an app**
- works on iPhone and Android
- video never leaves the phone
- native-feeling design

## Ideas explored and rejected (don't revisit without new evidence)

Accessibility statement checker (engineering-heavy, no personal connection) · Cutscene demo-video tool (too hard to build) · Visa-aware career kit (career-ops already has an H-1B plugin) · Tennis match charting (too much tapping per point) · Pickleball session board, rating explainer, newcomer guide (crowded/meh) · Daily strategy puzzle (Alan doesn't want a game) · Rules lookup (people just ask ChatGPT) · Weather/playability (exists).

## Sources

- SwingVision: https://apps.apple.com/US/app/id989461317
- Pickleball Eye: https://apps.apple.com/us/app/pickleball-eye/id6737577281
- ReplayNow: https://apps.apple.com/us/app/-/id6752911426
- NetSnap: https://play.google.com/store/apps/details?id=com.netsnap.app
- Capture Pickleball Highlights: https://apps.apple.com/us/app/id6742061673
- Padel X: https://apps.apple.com/app/id6764628509
- SEND-IT Replays: https://apps.apple.com/us/app/id6749706283
- Pickleball pain points research doc: https://claude.ai/artifact/Bg214ABnuxDVmKu1jhWKMR
- Concept prototype: https://claude.ai/artifact/5mqTJdS6huZZoogZEchWEU (made for the earlier native plan; shows Apple Watch and TestFlight)
