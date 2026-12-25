# Design System: Linecall

Goal: a web app that **feels native** on an iPhone, and still looks right on Android. Video is the hero. Keep the palette minimal.

A web app can get most of the way to native, but not all of it. Copy Apple's *feel*, meaning the layout, spacing, type, motion and glass. Do **not** copy Apple's assets: no SF Symbols, no bundled SF Pro font files and no Apple images. Our own brand type (Plus Jakarta Sans) and icons (Heroicons) sit on top of iOS layout, sizes and spacing.

## Principles

1. **Feels native.** Use a bottom tab bar, large titles, iOS type sizes, standard spacing and safe areas. No web-looking UI: no hover-only states, underlined links or default form styles.
2. **Video first.** Controls float over or below the video on glass. Nothing competes with the replay.
3. **One accent.** Ball yellow marks the one thing to tap next. Everything else is off-white on off-black.
4. **Readable from a few feet away.** Use large targets and text. The Save button is huge.
5. **Calm, not gamey.** No confetti, no badges, no scores.

## Design resources

- Apple Human Interface Guidelines (patterns, spacing, behavior): https://developer.apple.com/design/human-interface-guidelines/
- Apple iOS 27 Figma kit, for **mockups only** (don't export Apple assets into the app): https://developer.apple.com/design/resources/
- Heroicons (MIT): https://heroicons.com
- Plus Jakarta Sans (OFL): https://github.com/tokotype/PlusJakartaSans

## Color

Four colors only. The UI is dark-only: set `color-scheme: dark` and `<meta name="theme-color" content="#121314">`.

| Token (CSS variable) | Hex | Use | Never |
|---|---|---|---|
| `--ink` | #121314 | All backgrounds | As text |
| `--paper` | #F4F3EF | Text and icons; secondary text at 60% opacity | As a large background |
| `--accent` | #D4F03C | Primary action (Save, Start), selected state, "In" | On light backgrounds; as decoration |
| `--signal` | #FF453A | Recording dot, "Out" | Anywhere else |

Surfaces: `--ink`, plus Paper at 6–12% opacity for cards and glass. No extra greys or new hex values.

Contrast (WCAG):

| Pair | Ratio |
|---|---|
| Paper on Ink | 16.75:1 |
| Accent on Ink | 14.46:1 |
| Ink on Accent | 14.46:1 |
| Signal on Ink | 5.46:1 |
| Accent on Paper | 1.16:1 (never use) |

## Typography

Typeface: **Plus Jakarta Sans** (SIL OFL 1.1), chosen by Alan on December 12, 2026.

- Self-hosted: the woff2 files (latin + latin-ext, variable weight 200–800, ~49 KB) and `OFL.txt` live in `src/fonts/`. Never load it from Google Fonts or any CDN.
- `font-display: swap`, with the system font as the fallback:

```css
font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif;
```

- Letter-spacing is tuned for Plus Jakarta Sans (titles slightly tighter, body at 0). Apple's SF tracking values don't apply to it.

**Why not bundle SF Pro:** Apple's font license only covers making mockups for apps on Apple platforms. It doesn't allow embedding the font on a website. (Checked December 12, 2026: https://developer.apple.com/fonts/, https://developer.apple.com/forums/thread/733267)

We use **Apple's iOS text styles** (HIG typography, default "Large" Dynamic Type size). The tokens are in `tokens.css`.

| iOS style | Size / line height / weight | Use in Linecall |
|---|---|---|
| Large Title | 34 / 41 / 700 | Screen titles |
| Title 1 | 28 / 34 | (reserved) |
| Title 2 | 22 / 28 / 700 | Save button label |
| Title 3 | 20 / 25 | (reserved) |
| Headline | 17 / 22 / 600 | Section and card titles |
| Body | 17 / 22 / 400 | Body text |
| Callout | 16 / 21 | (reserved) |
| Subheadline | 15 / 20 | Row subtitles |
| Footnote | 13 / 18, Paper 60% | Metadata (time, fps) |
| Caption 1 / 2 | 12 / 16 · 11 / 13 | Small labels |
| Tab bar label | 10 / 500 | Tab bar |

- Frame counters and timers use Body with `font-variant-numeric: tabular-nums`.
- **Dynamic Type:** `1rem` = 17pt Body. On iPhone, `html { font: -apple-system-body }` makes every `rem` follow the iOS Text Size setting. Elsewhere, the base is 17px and follows the browser text size. Always use `rem` for text.

## Spacing and sizes (iOS)

- **8pt grid** with 4pt half-steps: 4, 8, 12, 16, 20, 24, 32.
- **Layout margin:** 16pt on the left and right of phone screens, plus safe areas.
- **Spacing rules (Alan, Dec 15):** every gap between elements is one of five sizes, named in `tokens.css`. Components use these names, not raw numbers:

  | Token | Size | Use it for |
  |---|---|---|
  | `--gap-tight` | 4 | a label and its sub-label |
  | `--gap-related` | 8 | heading → its text, list items, a section header → its group, side-by-side buttons, glass controls inset from the video edge |
  | `--gap-rows` | 12 | rows of controls, stacked buttons |
  | `--gap-group` | 16 | top bar → content on every screen, large title → content, video → controls, padding inside cards |
  | `--gap-section` | 24 | between separate groups or cards, before a sheet's main button |

  Padding inside a single control (a pill, a button) still uses the 4/8/12/16 steps directly. Focus rings show only for keyboard use: sheets focus themselves when they open, so nothing is highlighted on a tap.
- **Large-title screens:** an empty 44pt nav bar area, then the 34pt title.
- **Tab bar:** 49pt tall plus the home-indicator safe area, with a hairline (0.5px) separator on top. Icons are 26pt.
- **Touch targets:** at least 44×44pt. List rows are at least 44pt tall.
- **Corner radius:** 8 (small), 12 (cards, grouped rows), 20 (sheets), pill (glass capsules).
- **Pressed state:** controls dim to 60% opacity while pressed, like iOS.
- **Native touch behavior:** `touch-action: manipulation` (no double-tap zoom delay), no text selection or long-press callout on controls.
- **No bounce:** the page never rubber-bands when you scroll or drag (`overscroll-behavior: none` on `html` and `body`). Alan, Dec 12.
- **Replay fits one screen:** video, controls and the In / Out / Replay buttons all show above the tab bar with no scrolling. The video shrinks to make room. Alan, Dec 12.

## Icons (Heroicons)

Use **Heroicons** (MIT), 24px set:
- **Outline** (1.5px stroke) by default
- **Solid** for selected or active states

Copy only the needed SVGs into `src/icons/`, with Heroicons' LICENSE file. Don't load an icon font or a CDN. Verify each name at heroicons.com and pick the closest match if a name differs.

| Action / meaning | Heroicon |
|---|---|
| Live tab | `video-camera` |
| Replay tab | `play-circle` |
| Clips tab | `film` |
| Save replay | `backward` |
| Saved (Save button right after the tap) | `check-circle` solid |
| Play / pause | `play` / `pause` |
| Frame back / forward | `chevron-left` / `chevron-right` |
| Mark bounce | `map-pin` |
| Zoom / reset | `magnifying-glass-plus` / `arrows-pointing-in` |
| In | `check-circle` |
| Out | `x-circle` |
| Replay the point | `arrow-uturn-left` |
| Share | `arrow-up-on-square` (iOS-style share icon) |
| Keep (save to Clips) | `bookmark` (solid when kept) |
| Delete | `trash` |
| Remote trigger | `signal` (Heroicons has no Bluetooth icon) |
| Heat / battery | `fire` / `battery-50` |
| Install | `device-phone-mobile` |
| Browser menu (Android install steps) | `ellipsis-vertical` (Chrome), `bars-3` (Samsung Internet) |
| Privacy (welcome) | `lock-closed` |

## Feels instant (Dec 17)

- **Optimistic UI:** a tap shows its result at once, while the phone is still writing. Save shows "Saved", Keep shows "Kept", In/Out/Replay and the bounce mark change at once, and Delete removes the card at once. If the write fails, the change is undone and a note says why.
- **Skeletons:** while something loads, show gray shapes the same size as the real thing (Paper 12%, gently pulsing; still with Reduce Motion). Used for the Clips list, clip thumbnails and the Replay filmstrip.
- **No layout shift:** placeholders and real content take the same space, so nothing jumps when it arrives.
- **Partial update:** changing or deleting one clip updates only its card, never the whole list.

## Motion (Dec 17)

Short and quiet, like iOS: 150–350 ms, ease-out. **Reduce Motion turns all of it off.**

- **Tabs stay built.** A tab is built the first time it opens and then kept, hidden. Coming back shows it as you left it: no reload, no blink. The Replay video pauses while you're away and plays on when you return.
- **Tab switch:** a 150 ms cross-fade from the old tab to the new one. The tab icon you pick pops a little.
- **Buttons** press in slightly (97%) under the finger; color changes ease instead of jumping.
- **Pop-ins:** the verdict pill (In / Out / Replay) and the Keep icon pop in with a small overshoot.
- **Fade-ins:** a new replay video, filmstrip pictures, notes and empty states fade in.
- **Delete:** the clip's card fades and folds away; the clips below slide up. The install tip closes the same way.
- **Live:** the pills and the guide wait for the camera picture and fade in with it, so everything appears together.
- **Setup sheet:** slides up from the bottom and slides down to close (X, Done, a tap above it, Escape). It has a grabber and can be dragged down: past a quarter of its height, or a quick flick, closes it; otherwise it springs back.
- **Welcome:** Continue fades it away.

## Glass (Liquid Glass–style controls)

This is an approximation with CSS. It is not Apple's real material.

```css
.glass {
  background: rgb(244 243 239 / 0.10);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid rgb(244 243 239 / 0.18);
  border-radius: 999px;
}
```

- Only use glass over video or camera preview.
- If `prefers-reduced-transparency: reduce` is supported, use a solid Ink background at 92% opacity instead.

## Layout and components

- **Viewport:**
  - Use `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
  - Respect `env(safe-area-inset-*)`.
  - Use `100dvh` for full height.
- **Tab bar** (bottom, fixed):
  - Order: Live · Replay · Clips. The app opens on Live. (Setup became a sheet over Live, Dec 15.)
  - Each tab shows an icon above a 10–11px label.
  - The active tab uses Accent and the fill icon.
- **Top bar (all screens, Alan, Dec 13):** 44pt under the status bar, Ink background, a hairline (Paper 18%) at the bottom to match the tab bar. Centered: the app icon's mark (the "Corner": Paper L with the Accent ball, 22px) and "Linecall" in Headline bold. The ball is the only Accent in the bar. Hidden with the phone sideways, so the video keeps its full height. Large titles sit 16pt below it (Alan, Dec 13); on Live and Replay the video is 44pt shorter (Alan OK'd).
- **Video frame (Live and Replay, the same):** one frame fills the space above the controls (it does not hug the video); the video sits inside at its own shape. Rounded corners (12), a hairline edge (Paper 18%), 8px from the screen sides. Badges over the video are pills in the top-left corner, all the same size (36px, Subhead semibold). Shared CSS: `src/styles/video.css`. Alan, Dec 12.
- **Phone sideways (landscape):** Live and Replay put the video on the left at full height and the controls in a column on the right, like the iPhone Camera app. Alan, Dec 12.
- **Live:**
  - Camera preview fills the whole box (crop, no side bars). Alan, Dec 12. The saved clip keeps the full frame, so the edges you see on Live are always recorded. The camera turns on as soon as Live opens, without recording, like the Camera app (Alan, Dec 12). A glass "Not recording" pill shows until you tap **Start recording**. **Pause** ends recording but keeps the preview and the last 60 s, so Save still works; the pill reads "Paused · last 60 s kept". Locking the phone or switching apps pauses the same way ("Paused when you left the app"). **Resume recording** starts afresh (Dec 15). While paused, a quiet text button "Discard last 60 s" (Paper 60%, no fill, under Resume) throws the kept video away (Alan asked, Dec 15). When you're not recording, the camera turns off when you leave Live, to save battery.
  - A glass pill in the top-left corner shows the recording dot and "Keeping last 60 s · 60 fps".
  - **Bluetooth remote:** a page-turner (or keyboard) key press saves, the same as tapping Save, while recording or paused (Dec 15).
  - Health tip (while recording, only when frames keep dropping): a glass box across the bottom of the video, "**Frames are dropping.** Shade the phone from the sun, or let it cool. Pause, then Resume, to switch to 720p." (Dec 15).
  - Save at the bottom: Accent fill, Ink label, 50px tall. Pause (`pause` solid icon) sits under it, stacked, the same size (Paper 12% fill); while paused it becomes Resume recording (`play` solid icon) and Save stays on top. Start camera is the same size as Save. Alan, Dec 12.
  - No resolution picker: the app picks 1080p, or 720p if the phone can't. No test numbers for players; they show only when the link ends in `?debug`. Alan, Dec 12.
- **Replay:**
  - The video fills the width and shows the whole picture (fit), so nothing at the edge of the frame is hidden.
  - **Double-tap fills the box** (no side bars), like iPhone Photos; drag to move the picture. The pill shows "Fill · Reset". Double-tap again shows the whole picture. Live always shows the whole picture so aiming is honest. Alan asked for fill; we chose fit by default because cropping can hide the ball or line, Dec 12.
  - Below it, a control bar: frame back, play/pause, frame forward, speed (1x / 0.5x / 0.25x), zoom in (`magnifying-glass-plus`: 2x → 4x → 6x → 1x).
  - Under the bar, the scrubber sits on a filmstrip of 10 small pictures from the clip (Paper 18% hairline, 8 corners); its handle is a tall Accent bar. Under it, "−5 s" and "+5 s" pill buttons flank the frame readout (Dec 15).
  - When zoomed, a glass pill at the bottom right of the video shows "2.0x · Reset"; tap it (or double-tap the video) to go back to 1x. Alan found a greyed-out reset icon confusing, Dec 12. Moved from top right to make room for Keep and Share (Phase 3, waiting for Alan's OK).
  - A scrubber with a bounce marker sits below the control bar.
  - Call buttons are three equal outlined buttons. When selected, they fill with Accent (In), Signal (Out) or Paper (Replay).
  - A glass "‹ Live" pill at the top left of the video goes back to Live (recording never stopped).
  - The chosen call shows as a pill next to it (In / Out / Replay, same pill size, filled Accent / Signal / Paper).
  - Top right of the video: a glass "Keep" pill (`bookmark`) and a square glass Share pill, same 36px size. Kept clips show "Kept" with a solid Accent bookmark; tap again to take it out of Clips. Only kept clips are stored; the next Save replaces an unkept clip. Alan chose Keep, Dec 12.
- **Clips:**
  - An iOS-style grouped list, one group per day ("Today", "Yesterday", "Dec 10" headers). Each row shows a thumbnail, the time with the call tag beside it, then length and size on the line below (the tag sits by the time so a wide tag like "Out" never pushes the facts to a new line). The line name ("Baseline · 60 s") shows for clips saved after a line was picked.
  - Tap a row to watch it in Replay. A footnote shows how much space Linecall uses.
  - Actions per row: Share and Delete (Delete asks for confirmation). A deleted clip also leaves Replay (Alan, Dec 12). Pause on Live does not clear Replay: a saved clip stays until the next Save.
- **Setup (a sheet over Live, Dec 15):**
  - A bottom sheet (native `<dialog>`, Ink, 20 top corners, grabber on top, dimmed camera behind, round X close). Drag it down or tap above it to close (Dec 17). Opens by itself until a line is picked; the glass line pill on Live ("Baseline ▾") opens it again.
  - Line picker (segmented control; the picked line uses Accent). The pick is remembered and names new clips.
  - A court seen from above: lines in Paper 60%, the chosen line in Accent, a Paper phone on the fence with a soft wedge for what it sees. One bold mount tip under it, then "Mount it low…" in secondary text. Accent Done button.
  - On Live, while not recording: a thin dashed Paper guide line down the middle and a glass tip "Put the baseline on the guide". Hidden while recording.
- **Screens that scroll** (Clips) scroll inside their own box, never the whole page, so iPhone Safari's toolbar can't push the fixed top bar down (Dec 15).
- **Install tip:** a small card at the top of Clips (where losing clips matters): `device-phone-mobile` in Accent, "Add Linecall to your Home Screen", why, then how. On iPhone: Safari can clear a website's data after 7 days without a visit, and three steps: tap Share (inline `arrow-up-on-square`; "No Share button? Tap ••• first", since Safari's toolbar layouts differ), View More → Add to Home Screen, Add (Alan's iPhone, Dec 15). On Android (Dec 24) the title says "Home screen", like Android does, and the reason is that the browser is less likely to clear clips when space runs low. It shows an Accent "Install app" button when the browser offers its install prompt; if not, three steps for the phone's built-in browser. Chrome: the menu (inline `ellipsis-vertical`), Install and create shortcut (older name: Add to Home screen), Install. Samsung Internet: the menu (inline `bars-3`), Add page to → Home screen, Add. Other Android browsers without a prompt show no tip, because they may only add a shortcut that opens in the browser. An X hides it for good. Hidden once installed (`display-mode: standalone`) (Dec 15).

- **First-run welcome (Alan OK'd Dec 15, Accent icons):** shown once, before the camera is asked for (PRD flow 1). It covers the whole app, top bar and tab bar included. From the top: the Corner mark (56pt), "Welcome to Linecall" (Large Title, centered), then four rows, each with a 32pt Heroicon in Accent, a Headline and a secondary line: `video-camera` "Set your phone on the fence", `backward` "Tap Save after a close call", `magnifying-glass-plus` "Settle it frame by frame", `lock-closed` "Video never leaves your phone" (the in-app privacy note). At the bottom: a footnote "Next, Linecall asks to use your camera. It never uses the microphone." and an Accent **Continue** button. Continue turns on the camera, and the Setup sheet opens. People who already picked a line skip it.
- **Empty states (Dec 15):** Replay and Clips keep their large title; below it, centered: a 48pt outline icon in Paper 60%, a Title 3 title, one secondary line and at most one Accent pill button. Replay: `play-circle`, "No replay yet", "On Live, tap Save after a close call. The replay opens here.", **Go to Live**. Clips: `film`, "No clips yet", "In Replay, tap Keep to save a clip here. Clips stay on this phone." (no button).

## Desktop (Alan, Dec 15)

- Linecall is made for phones. On a wide screen with a mouse (at least 1024 × 600, `hover: hover`, `pointer: fine`), the app keeps its phone layout in a centered 430pt column with a hairline on each side. The Setup sheet opens at the same width.
- To the left of the column, a short note: the Corner mark (48pt), "Made for phones" (Title 1), "Linecall works best on a phone set on the fence. Open this page on your phone:", the page address in bold Paper, and a footnote "You can still try it here with your computer's camera."
- No other desktop features. A real desktop / tournament organizer experience is in the TASKS.md backlog.

## Motion and feedback

- Use short, simple transitions (150–250ms ease-out). Respect `prefers-reduced-motion`.
- **On save:** a brief Accent flash around the Save button plus a "Saved" toast.
- **Haptics:**
  - Android: `navigator.vibrate(30)`, where supported.
  - iPhone: don't rely on haptics. Safari is believed not to support the Vibration API; verify on caniuse.

## App icon

"Corner", chosen by Alan on December 13, 2026: an off-white **L** of court lines (sideline + baseline) on Ink, with an Accent ball touching both lines. It doubles as an L for Linecall. No text, no Signal.

- Files live in `public/` (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`) and `public/icons/` (`icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon-maskable.svg`).
- Master geometry (100×100): L path `M21 18h8v54h50v8H21z`, ball `cx 47 cy 54 r 18`.
- Maskable version: the mark is scaled to 78% so it stays inside Android's safe circle.
- The 16px favicon frame is hand-tuned on the pixel grid; the top bar mark reuses it.
- README logo: `docs/images/logo.svg`. GitHub social preview: `docs/images/social-preview.png` (1280×640, uploaded by hand in repo Settings).

## Accessibility

- Use real `<button>` elements with `aria-label`s, for example "Save last 60 seconds", "Step back one frame" and "Call: In".
- Text scales with browser settings, and controls wrap instead of truncating.
- Touch targets are at least 44×44px; Save is much larger.
- Never rely on color alone: In and Out always show an icon and a label.
- Focus states must be visible, using a 2px Accent outline.
- **Accessibility pass (Dec 15):**
  - Every screen has one heading. Live and Replay have a hidden "Live" / "Replay" heading for screen readers.
  - A button's spoken label contains the words you see on it (for Voice Control). Clips row buttons name their clip ("Share the clip from Today, 3:42 PM").
  - Keyboard: the tab bar and the line picker are one Tab stop each; the arrow keys move inside them. On Live, a remote's keys save only when nobody is using a keyboard (no focus ring showing).
  - Large text: the top bar title stops growing at 22px and the tab labels at 11px (like iOS), so the bars keep their height. Everything else grows; buttons wrap their words (icon above word) instead of cutting them off.
  - The live frame rate on the recording pill is not read aloud every second.
  - Reduce Motion: the recording dot doesn't pulse.
  - Increase Contrast (`prefers-contrast: more`): secondary text goes to Paper 80% and hairlines to Paper 40%. Still the four colors.
  - Page pinch-zoom stays off (Alan, Dec 12). Text size follows the phone's Text Size setting instead.

## Android

The same design works on Android: Plus Jakarta Sans, Heroicons and the 4 colors look the same there. No separate design is needed for v1.
