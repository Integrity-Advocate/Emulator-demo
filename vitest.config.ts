import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Kept apart from vite.config.ts: the tests are pure TypeScript (node
// environment) and need only the `@` alias, not the React/Tailwind plugins.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
