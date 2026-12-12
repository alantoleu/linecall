import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

// The site lives at https://alantoleu.github.io/linecall/
export default defineConfig({
  base: '/linecall/',
  plugins: [svelte()],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
