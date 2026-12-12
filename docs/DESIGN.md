# Design System: Linecall

Goal: a web app that **feels native** on an iPhone, and still looks right on Android. Video is the hero. Keep the palette minimal.

A web app can get most of the way to native, but not all of it. Copy Apple's *feel*, meaning the layout, spacing, type, motion and glass. Do **not** copy Apple's assets: no SF Symbols, no bundled SF Pro font files and no Apple images.

## Principles

1. **Feels native.** Use a bottom tab bar, large titles, standard spacing, safe areas and system font. No web-looking UI: no hover-only states, underlined links or default form styles.
2. **Video first.** Controls float over or below the video on glass. Nothing competes with the replay.
3. **One accent.** Ball yellow marks the one thing to tap next. Everything else is off-white on off-black.
4. **Readable from a few feet away.** Use large targets and text. The Save button is huge.
5. **Calm, not gamey.** No confetti, no badges, no scores.

## Design resources

- Apple Human Interface Guidelines (patterns, spacing, behavior): https://developer.apple.com/design/human-interface-guidelines/
- Apple iOS 27 Figma kit, for **mockups only** (don't export Apple assets into the app): https://developer.apple.com/design/resources/
- Phosphor icons (MIT): https://phosphoricons.com
- Concept prototype: `docs/concept/index.html`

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

Use the system font stack. Do **not** bundle font files.

```css
font-family: -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif;
```

On iPhone this shows SF Pro, and on Android it shows Roboto.

| Use | Size / weight |
|---|---|
| Screen title (large) | 34px / 700 |
| Section and card titles | 17px / 600 |
| Body | 17px / 400 |
| Metadata (time, fps) | 13px / 400, Paper 60% |
| Frame counter, timers | 17px with `font-variant-numeric: tabular-nums` |
| Save button label | 22px / 700 |

Use `rem` units so text follows browser text-size settings.

## Icons (Phosphor)

Use **Phosphor** (MIT):
- **Regular** weight by default
- **Fill** weight for selected or active states

Copy only the needed SVGs into `src/icons/`, with Phosphor's LICENSE file. Don't load an icon font from a CDN. Verify each name at phosphoricons.com and pick the closest match if a name differs.

| Action / meaning | Phosphor icon |
|---|---|
| Setup tab | `crosshair` |
| Live tab | `video-camera` |
| Replay tab | `play-circle` |
| Clips tab | `film-strip` |
| Save replay | `arrow-counter-clockwise` |
| Play / pause | `play` / `pause` |
| Frame back / forward | `skip-back` / `skip-forward` |
| Mark bounce | `map-pin` |
| Zoom / reset | `magnifying-glass-plus` / `arrows-in` |
| In | `check-circle` |
| Out | `x-circle` |
| Replay the point | `arrow-u-up-left` |
| Share | `export` (iOS-style share icon) |
| Delete | `trash` |
| Remote trigger | `bluetooth` |
| Heat / battery | `thermometer-hot` / `battery-medium` |
| Install | `device-mobile` |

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
  - Order: Setup · Live · Replay · Clips.
  - Each tab shows an icon above a 10–11px label.
  - The active tab uses Accent and the fill icon.
- **Live:**
  - Camera preview at full width.
  - A glass capsule at the top shows the recording dot and "Keeping last 20 s · 60 fps".
  - A huge Save button at the bottom: Accent fill, Ink label, 72px minimum height.
- **Replay:**
  - The video fills the width.
  - Below it, a glass control bar: frame back, play/pause, frame forward, speed (1x / 0.5x / 0.25x), zoom reset.
  - A scrubber with a bounce marker sits below the control bar.
  - Call buttons are three equal outlined buttons. When selected, they fill with Accent (In), Signal (Out) or Paper (Replay).
- **Clips:**
  - An iOS-style grouped list. Each row shows a thumbnail, line label, time and call tag.
  - Actions per row: Share and Delete (Delete asks for confirmation).
- **Setup:**
  - Camera preview with a thin Paper guide line to align with the court line.
  - Line picker (segmented control).
  - Checklist rows with icons.
- **Install tip:** a small card that explains Share → "Add to Home Screen" on iPhone, or Install on Android. Hide it once the app is installed (`display-mode: standalone`).

## Motion and feedback

- Use short, simple transitions (150–250ms ease-out). Respect `prefers-reduced-motion`.
- **On save:** a brief Accent flash around the Save button plus a "Saved" toast.
- **Haptics:**
  - Android: `navigator.vibrate(30)`, where supported.
  - iPhone: don't rely on haptics. Safari is believed not to support the Vibration API; verify on caniuse.

## App icon

- A simple mark: a ball-yellow ball touching an off-white line on an off-black field. No text.
- Sizes needed:
  - 180px `apple-touch-icon`
  - 192px and 512px PNGs in the manifest
  - a 512px "maskable" version for Android, with safe padding
- Test it at small sizes.

## Accessibility

- Use real `<button>` elements with `aria-label`s, for example "Save last 20 seconds", "Step back one frame" and "Call: In".
- Text scales with browser settings, and controls wrap instead of truncating.
- Touch targets are at least 44×44px; Save is much larger.
- Never rely on color alone: In and Out always show an icon and a label.
- Focus states must be visible, using a 2px Accent outline.

## Android

The same design works on Android: the system font shows Roboto there, and Phosphor and the 4 colors work the same. No separate design is needed for v1.
