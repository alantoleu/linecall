# CLAUDE.md

Instructions for Claude Code in this repository. Read this first, every session.

## What this is

**Linecall** (working name) is a free, open-source **web app** that settles pickleball line calls.
- The phone sits on the fence with the app open in the browser. It keeps only the last ~60 seconds of video.
- After a close call, a player taps Save (or presses a Bluetooth remote).
- Everyone reviews the bounce in slow motion, frame by frame, zoomed in on the line, then calls it In, Out or Replay the point.

It targets iPhone (Safari) first and Android (Chrome) at the same time. It is hosted on GitHub Pages.

**Owner:** Alan (product designer, GitHub `alantoleu`). He is not a professional engineer and works on a **Windows PC**. Explain decisions in plain English.

**Full context:** `docs/PRD.md`, `docs/DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/TASKS.md`, `docs/RESEARCH.md`.

## Non-negotiables

1. **Feels native on iPhone.** Use native patterns: bottom tab bar, safe areas, iOS type sizes and spacing. No UI kits, component libraries or CSS frameworks.
2. **Icons: Heroicons only** (MIT): outline by default, solid for selected. Copy SVGs into `src/icons/` with the LICENSE. Do not use SF Symbols or Apple assets; they are not licensed for the web.
3. **Font: Plus Jakarta Sans** (SIL OFL 1.1), self-hosted from `src/fonts/` with its OFL.txt. Never load fonts from a CDN or Google Fonts. The fallback stack lives in `tokens.css` (`--font-sans`). Never bundle SF Pro (Apple's license forbids it).
4. **Colors: four only, dark-only.** Use the CSS variables in `tokens.css` and never hard-code other colors.
   - `--ink` `#121314`: backgrounds; surfaces are Paper at 6–12% opacity.
   - `--paper` `#F4F3EF`: text and icons; secondary text is Paper at 60%.
   - `--accent` `#D4F03C`: the one accent, for primary actions, selection and "In".
   - `--signal` `#FF453A`: only the recording dot and "Out".
   - There is no light mode, because yellow on a light background is unreadable (1.16:1).
5. **Glass-style controls over video**, using the `.glass` class from DESIGN.md.
6. **Privacy:**
   - Video never leaves the phone.
   - No accounts, analytics, ads, trackers, uploads, third-party requests or CDNs at runtime.
   - No microphone (`audio: false`).
7. **Free and open source (MIT).** No paywalls.
8. **Approved dependencies only:** Svelte, Vite, TypeScript, Mediabunny, vite-plugin-pwa, @vitejs/plugin-basic-ssl, Vitest, Playwright. Anything else needs Alan's OK.

## Tech stack

- **App:** Svelte 5 + TypeScript + Vite. Static build deployed to GitHub Pages at https://linecall.live (`base: '/'`).
- **Browser APIs:** getUserMedia, WebCodecs, IndexedDB, Web Share, Screen Wake Lock.
- **MP4:** Mediabunny (MPL-2.0; don't modify its files).
- **Tests:** Vitest (logic) and Playwright with Chromium's fake camera (flows).
- **Supported:** Safari on iOS 18.4+ (main testing on iOS 26+) and current Chrome on Android.

## How to work

- **Inspect before changing.** Read the relevant files and `docs/TASKS.md` before editing.
- **Small steps.** Do one task from `docs/TASKS.md` at a time, and tick it only when its "Done when" is met.
- **Preserve working behavior.** Don't refactor unrelated code.
- **Check after each step:** run typecheck, unit tests and build.
- **Camera, encoding speed, heat and frame rate can only be judged on a real phone.**
  - Say clearly when something needs Alan to test it on his iPhone.
  - Give him the exact link and the steps to test.
- **Windows:**
  - Alan uses PowerShell. Give commands that work in PowerShell.
  - Use paths with forward slashes in code.
  - Watch for Windows Firewall prompts when the dev server runs.
- **Never claim** something works, passes tests or was deployed unless you verified it in this session.
- **Ask Alan before:**
  - creating, renaming or deleting GitHub repos
  - pushing
  - changing GitHub settings (like Pages)
  - adding dependencies
  - changing the design rules above
  - installing software on his PC
  - anything that costs money
- **Commit messages:** short, present tense, describing the user-visible change.
- Explain trade-offs in plain language. Alan decides product and design questions.

## Commands

Real scripts (from `package.json`, Phase 0):

```powershell
npm install            # install dependencies
npm run dev            # local dev server: http://localhost:5173/
npm run dev:phone      # HTTPS dev server on Wi-Fi for phone testing: https://<PC-IP>:5173/
npm run check          # typecheck (svelte-check + tsc)
npm test               # unit tests (Vitest)
npm run build          # production build into dist/
npm run preview        # serve the built dist/ locally
npm run preview:phone  # build, then serve dist/ over HTTPS on Wi-Fi (service worker; Safari may refuse it on the self-signed certificate)
gh auth status         # GitHub login check
gh run list -R alantoleu/linecall --limit 5   # recent CI / deploy runs
```

Not set up yet (Phase 1):
- `npm run test:e2e` (Playwright with a fake camera)

**Deploy:** every push to `main` runs `.github/workflows/deploy.yml` and publishes to GitHub Pages. `.github/workflows/ci.yml` runs check, test and build on every push and pull request.

Live site: https://linecall.live (custom domain, set in GitHub > Settings > Pages; DNS at Squarespace). The old address https://alantoleu.github.io/linecall/ redirects there.

## Definition of done (for any task)

- Typecheck, unit tests and build pass. New logic has tests.
- Follows the non-negotiables above.
- Every control has an accessible label. The layout works at large text sizes and on a 375px-wide screen.
- Anything involving the camera was tested on a real phone by Alan, or is clearly marked "needs phone test".
- `docs/TASKS.md` is updated.
