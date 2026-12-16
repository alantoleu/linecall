# Architecture: Linecall (web app)

A static web app. There is no server: GitHub Pages hosts the files, and everything else runs in the phone's browser.

## Stack

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript | Catches mistakes early |
| UI | **Svelte 5** | Components read like HTML + CSS, which is easy for a designer to follow. Small output. |
| Build tool | **Vite** | Fast, standard, official GitHub Pages guide |
| Video encode/decode | **WebCodecs** (browser built-in) | Encodes camera frames as H.264 in real time |
| MP4 files | **Mediabunny** (MPL-2.0) | Writes encoded video into a real `.mp4` file in the browser |
| Storage | **IndexedDB** (browser built-in) | Stores clip files and their details on the phone |
| Offline / install | Web app manifest + service worker (**vite-plugin-pwa**, MIT) | "Add to Home Screen" and offline use. The service worker keeps a copy of every built file (about 580 KB). Updates use `registerType: 'prompt'` with no prompt: a new version waits until Linecall is fully closed, so it can never reload the page mid-recording (Dec 15). |
| Icons | Heroicons SVGs copied into `src/icons/` (MIT) | No icon dependency at runtime |
| Font | Plus Jakarta Sans woff2 in `src/fonts/` (OFL) | Self-hosted: no font CDN, works offline |
| Unit tests | **Vitest** | Tests the logic, such as the ring buffer and clip store |
| Browser tests | **Playwright** with Chromium's fake camera | Tests the app flow without a phone |
| Hosting | **GitHub Pages** via GitHub Actions | Free, and lives in the same repo |

The only approved dependencies are the ones in this table. Anything new needs Alan's OK.

## Pipeline

```
Back camera (getUserMedia, 60 fps target, no audio)
   │
   ├──► <video> live preview (Live tab)
   │
   └──► Frame source
          • MediaStreamTrackProcessor (Safari iOS 18+, Chrome)  ← preferred
          • fallback: video.requestVideoFrameCallback + new VideoFrame(video)
             │
             ▼
        VideoEncoder (H.264, keyframe every 1 s, ~6–10 Mbps)
             │  EncodedVideoChunk
             ▼
        RingBuffer: list of 1-second "groups" (each starts with a keyframe)
        keeps the newest ~64 s, drops older groups
             │
      [Save tapped / remote key]
             │  copy groups covering the last ~60 s (start at a keyframe)
             ▼
        Mediabunny → MP4 Blob  →  ClipStore (IndexedDB) + metadata
             │
             ▼
        Replay: <video src=blob URL>  (playbackRate 1 / 0.5 / 0.25)
        Frame step: seek by 1/fps while paused; read the shown frame with
        requestVideoFrameCallback. If Safari steps inaccurately, fall back to
        decoding the current 1-second group with VideoDecoder and drawing to <canvas>.
```

Where frames are read (checked Dec 2026, [caniuse](https://caniuse.com/mdn-api_mediastreamtrackprocessor), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrackProcessor)):
- **Safari** has `MediaStreamTrackProcessor` only inside a worker. We clone the camera track and move it into `capture.worker.ts`.
- **Chrome** has it on the main page. We read there and move the frame stream into the worker.
- Otherwise we copy frames from the `<video>` with `requestVideoFrameCallback`.

The encoder, ring buffer and MP4 step all run in the worker.

Why encoded chunks? Raw frames would use gigabytes. The encoded stream at about 8 Mbps × 64 s is around **64 MB** (Phase 1 measured about 28 MB for 24 s at 1080p60, so expect about 70 MB).

## Modules (`src/`)

| Folder | Responsibility |
|---|---|
| `lib/capture/` | `camera.ts` (getUserMedia, settings readout, restart), `frameSource.ts` (MSTP or rVFC fallback), `encoder.ts` (VideoEncoder setup, keyframe timing, health stats) |
| `lib/buffer/` | `ringBuffer.ts`: pure logic. It stores chunk groups, trims by time and returns the last N seconds starting at a keyframe. Fully unit-tested. |
| `lib/clips/` | `mux.ts` (chunks → MP4 using Mediabunny), `clipStore.ts` (IndexedDB: save, list, get, delete; persist request), `share.ts` (Web Share with files; download fallback) |
| `lib/replay/` | `player.ts` (speeds, seek, frame step), `zoom.ts` (pinch/pan with pointer events, 1–6x, double-tap reset) |
| `lib/device/` | `wakeLock.ts` (request and re-request on visibility change), `keys.ts` (Space/Enter/arrows/PageDown → Save), `health.ts` (dropped frames, encoder queue → auto lower resolution) |
| `screens/` | One file per tab: `Live.svelte`, `Replay.svelte`, `Clips.svelte`. Setup is `components/SetupSheet.svelte` over Live |
| `components/` | Shared UI pieces used by several screens, such as `TabBar.svelte` |
| `styles/` | `tokens.css` (4 colors, type scale, spacing), `glass.css` |
| `icons/` | Heroicons SVGs + LICENSE |
| `fonts/` | Plus Jakarta Sans woff2 (latin, latin-ext) + OFL.txt |

Keep `lib/` free of Svelte code, so the core logic can be tested without a UI.

## Key details

- **Camera request:**
  ```js
  { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }, audio: false }
  ```
  - Phase 1 also tries 1920×1080.
  - Always read `track.getSettings()` and show the **real** fps and size.
- **Encoder config:**
  - Codec: H.264 (`avc1.*`). Check `VideoEncoder.isConfigSupported` first.
  - `latencyMode: 'realtime'`.
  - Keyframe every `fps` frames.
  - If `encodeQueueSize` keeps growing, frames are being dropped. Lower the resolution and show a small warning.
- **Ring buffer:**
  - Store groups by timestamp and trim anything older than 64 s.
  - The save window is the last 60 s, starting at the nearest keyframe at or before `now − 60 s` (was 20 s until Dec 15).
- **Save:**
  - Copy the chunk list, so recording continues untouched.
  - Mux the copy to MP4 off the main path, then store the clip.
  - Target: under 3 s.
- **Clip metadata:**
  ```
  { id, createdAt, durationMs, fps, width, height, lineLabel, call: 'none'|'in'|'out'|'replay', bounceTimeMs|null }
  ```
- **Storage:**
  - Call `navigator.storage.persist()` once. WebKit decides with heuristics, such as whether the app was added to the Home Screen.
  - Show free space using `navigator.storage.estimate()`.
- **Interruptions:**
  - On `visibilitychange` → hidden, or when the track ends or mutes: stop the encoder, keep the clips, and show "Recording paused. Tap to resume."
  - Re-request the wake lock when the app becomes visible again.
- **HTTPS:** the camera only works on HTTPS. GitHub Pages provides it.
- **Base path:** the site lives at the root of its own domain, `https://linecall.live/`, so Vite `base` is `'/'`. The domain is set in GitHub > Settings > Pages (DNS at Squarespace). The old `https://alantoleu.github.io/linecall/` address redirects there.
- **Moving domains resets phone data:** clips, settings and the Home Screen app belong to one address (origin). After a move, friends must open the new link and add it to the Home Screen again; clips saved under the old address stay behind.

## Testing on a real phone from Windows

The camera, encoder speed and heat can **only** be judged on a real phone. Three ways to get the app onto the phone:

1. **Local network (fastest loop):**
   - Run `npm run dev:phone` (Vite `--host` with `@vitejs/plugin-basic-ssl`).
   - On the phone, open `https://<PC-IP>:5173` and tap through the certificate warning.
   - If Windows Firewall asks about Node, allow it on **private** networks.
2. **Cloudflare Quick Tunnel** (if option 1 fails):
   - Run `cloudflared tunnel --url http://localhost:5173`.
   - This gives a temporary public `https://…trycloudflare.com` link. It's free with no account; the link changes each time and is for testing only.
3. **GitHub Pages deploy** (slowest but simplest): push to `main`, wait 1–2 minutes, then open the live link.

## Testing strategy

- **Unit (Vitest):** ring buffer trimming and save windows, clip metadata, the key-to-Save mapping, and time/frame math.
- **Browser (Playwright, Chromium):**
  - Use the flags `--use-fake-device-for-media-stream`, `--use-fake-ui-for-media-stream` and optionally `--use-file-for-fake-video-capture=<file.mjpeg>`.
  - Flows to test: start, save, the clip appears, replay opens, set call, delete.
- **Manual on phone (every phase):** a short checklist in TASKS.md, run on Alan's iPhone and one Android phone.
- **CI (GitHub Actions):** typecheck, unit tests and build on every push. Deploy to Pages on `main`.
