import { svelte } from '@sveltejs/vite-plugin-svelte'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// The site lives at the root of its own domain: https://linecall.live/
// The domain is set in GitHub > Settings > Pages (a CNAME file is ignored when deploying with Actions).
export default defineConfig(({ mode }) => ({
  base: '/',
  plugins: [
    svelte(),
    // Installable app + offline: a manifest and a service worker that keeps a copy of the app on the phone.
    VitePWA({
      // A new version waits until Linecall is fully closed, so an update can never reload the page mid-recording.
      registerType: 'prompt',
      injectRegister: 'script',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Linecall',
        short_name: 'Linecall',
        description: 'Free instant replay for pickleball line calls.',
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#121314',
        theme_color: '#121314',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,ico}'],
        // The link-preview picture is only for Messages and social apps, so the phone doesn't need an offline copy.
        globIgnores: ['**/social-preview.png'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
      },
    }),
    // `npm run dev:phone` and `npm run preview:phone` use HTTPS with a self-signed certificate, because the camera only works on HTTPS.
    ...(mode === 'phone' ? [basicSsl()] : []),
  ],
  worker: { format: 'es' },
  test: {
    include: ['src/**/*.test.ts'],
  },
}))
