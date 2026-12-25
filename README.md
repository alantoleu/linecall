<p align="center"><img src="docs/images/logo.svg" width="96" height="96" alt="Linecall logo: an L of court lines with a yellow ball touching both"></p>

<h1 align="center">Linecall</h1>

**Settle the line call in ten seconds.** It's a free, open-source replay app for pickleball, and it runs in your phone's browser.

Put your phone on the fence and open Linecall. It keeps only the last 60 seconds of video. After a close call, tap Save and watch the bounce again in slow motion, zoomed in on the line. Then call it In or Out, or replay the point.

<p align="center"><a href="https://linecall.live"><b>Try it now: linecall.live</b></a><br>Open it on your phone. You don't need to install anything or make an account.</p>

> Status: in testing with friends. Works on iPhone (Safari) and Android (Chrome).

## How it works

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/images/step-1-fence.svg" width="240" alt="A pickleball court from above. A phone sits low on the back fence at the end of the sideline, looking along it."></td>
    <td align="center" width="33%"><img src="docs/images/step-2-save.svg" width="240" alt="A phone showing Linecall while recording. A finger taps the big yellow Save button."></td>
    <td align="center" width="33%"><img src="docs/images/step-3-call.svg" width="240" alt="The replay zoomed in on the line, frame by frame. The ball bounces touching the line, so the call is In."></td>
  </tr>
  <tr>
    <td align="center"><b>1. Set it on the fence</b><br>Point the phone down a line and tap Start recording.</td>
    <td align="center"><b>2. Tap Save after a close call</b><br>The replay opens right away. Recording keeps going.</td>
    <td align="center"><b>3. Settle it frame by frame</b><br>Mark where the ball bounced, then call it In or Out.</td>
  </tr>
</table>

## Screens

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/images/screens/setup.png" width="200" alt="Setup sheet: pick the line to film (Sideline, Baseline or Kitchen line), with a court diagram showing where to put the phone."></td>
    <td align="center" width="25%"><img src="docs/images/screens/live.png" width="200" alt="Live screen while recording: Keeping last 60 s at 60 fps, the sideline running away from the camera, a ball in the air, and a big yellow Save last 60 s button."></td>
    <td align="center" width="25%"><img src="docs/images/screens/replay.png" width="200" alt="Replay zoomed 2.5x on the bounce: the ball touches the line, the bounce is marked, and the call is In."></td>
    <td align="center" width="25%"><img src="docs/images/screens/clips.png" width="200" alt="Clips list with two kept clips, one called Out and one called In."></td>
  </tr>
  <tr>
    <td align="center"><b>Set up</b></td>
    <td align="center"><b>Live</b></td>
    <td align="center"><b>Replay</b></td>
    <td align="center"><b>Clips</b></td>
  </tr>
</table>

<sub>Real app screens. The camera picture is an illustration, not a real court.</sub>

## Why I built this

I'm Alan, a product designer and a semi-pro pickleball player. I wanted to contribute to the game in some way, and doing both gave me the idea for Linecall. I also always wanted to create something personal, something that I own.

Other pickleball apps charge for small, useful features. I find that frustrating, because those features could benefit the sport if everyone could use them. So Linecall is free, with no subscription and no ads.

## Features

- Video never leaves your phone. There are no uploads and no tracking.
- Send clips to the group chat or save them to Photos.
- You can add Linecall to your Home Screen.
- You can also save with a Bluetooth remote (still being tested).

## Requirements

- iPhone with iOS 18.4 or later (best on iOS 26+), or an Android phone with current Chrome
- A way to stand the phone up: a fence clip or tripod

## Use it

The steps for iPhone and Android are in [`docs/SHARING.md`](docs/SHARING.md).

## Run it locally

You need Node.js (LTS) and Git.

```bash
git clone https://github.com/alantoleu/linecall.git
cd linecall
npm install
npm run dev
```

The camera needs HTTPS when you test on a phone. The steps are in `docs/ARCHITECTURE.md`, under "Testing on a real phone from Windows".

## Under the hood

Your browser encodes the camera feed in real time with WebCodecs and keeps the last ~64 seconds in memory. When you tap Save, the last 60 seconds become an MP4 file stored on your phone. There is more detail in `docs/ARCHITECTURE.md`.

## For friendly games

One phone shows one line from one angle, so use replays to settle disagreements between friends. In a tournament, the rules and the officials decide.

## Contributing

Ideas and bug reports are welcome as GitHub issues. See `CONTRIBUTING.md`.

## License

MIT. See `LICENSE`. Third-party:
- Mediabunny (MPL-2.0)
- Heroicons (MIT)
- Plus Jakarta Sans font (SIL Open Font License 1.1)
