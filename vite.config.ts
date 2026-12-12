import { svelte } from '@sveltejs/vite-plugin-svelte'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vitest/config'

// The site lives at https://alantoleu.github.io/linecall/
export default defineConfig(({ mode }) => ({
  base: '/linecall/',
  // `npm run dev:phone` uses HTTPS with a self-signed certificate, because the camera only works on HTTPS.
  plugins: [svelte(), ...(mode === 'phone' ? [basicSsl()] : [])],
  worker: { format: 'es' },
  test: {
    include: ['src/**/*.test.ts'],
  },
}))
