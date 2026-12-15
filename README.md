<p align="center"><img src="docs/images/logo.svg" width="96" height="96" alt="Linecall logo: an L of court lines with a yellow ball touching both"></p>

<h1 align="center">Linecall</h1>

**Settle the line call in ten seconds.** It's a free, open-source replay app for pickleball, and it runs in your phone's browser.

Put your phone on the fence and open Linecall. It keeps only the last 60 seconds of video. Close call? Tap Save, then watch the bounce in slow motion, frame by frame, zoomed in on the line. Call it In, Out, or replay the point.

> Status: in development. Early version (tab bar only) is live: https://alantoleu.github.io/linecall/

<!-- Add a "Try it now" button and a short demo GIF here once recording works. -->

## Planned for v1

- **No install:** open a link on iPhone (Safari) or Android (Chrome). You can add it to your Home Screen.
- **Rolling 20-second buffer:** records nonstop without filling your phone.
- **Save without stopping:** tap Save, or use a Bluetooth remote (if it passes testing).
- **Replay tools:** slow motion, frame-by-frame stepping and pinch zoom.
- **Make the call:** mark the bounce, then call it In / Out / Replay the point.
- **Share:** send clips to the group chat or save them to Photos.
- **Private by design:** no account, no uploads and no tracking. Video never leaves your phone.
- **Free:** no subscription and no ads.

## Requirements

- iPhone with iOS 18.4 or later (best on iOS 26+), or an Android phone with current Chrome
- A way to stand the phone up: a fence clip or tripod

## Use it

See [`docs/SHARING.md`](docs/SHARING.md) for the steps on iPhone and Android.

## Run it locally

You need Node.js (LTS) and Git.

```bash
git clone https://github.com/alantoleu/linecall.git
cd linecall
npm install
npm run dev
```

The camera needs HTTPS when you test on a phone. See `docs/ARCHITECTURE.md` → "Testing on a real phone".

## How it works

Your browser encodes the camera feed in real time with WebCodecs and keeps the last ~64 seconds in memory. When you tap Save, the last 60 seconds become an MP4 file stored on your phone. Nothing is uploaded. See `docs/ARCHITECTURE.md`.

## Line calls are friendly, not official

One phone shows one line from one angle. Use replays to settle friendly disagreements; tournament rules and officials still apply.

## Contributing

Ideas and bug reports are welcome as GitHub issues. See `CONTRIBUTING.md`.

## License

MIT. See `LICENSE`. Third-party:
- Mediabunny (MPL-2.0)
- Heroicons (MIT)
- Plus Jakarta Sans font (SIL Open Font License 1.1)
