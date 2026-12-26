import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset URLs plus hash routing mean the build works under any path,
  // including https://<user>.github.io/<repo>/, without knowing the repo name.
  base: './',
  plugins: [react()],
  build: {
    // One stylesheet for the whole site (about 20 kB zipped). Split per lesson, the files pile up
    // as you move around, so a lesson could look different depending on what you opened before it.
    cssCodeSplit: false,
    // The first versions with light-dark(). The fallback for older ones is fixed at the root, so
    // the dark hero of a lesson would keep its light colours.
    cssTarget: ['chrome123', 'firefox120', 'safari17.5'],
  },
  test: { environment: 'jsdom', setupFiles: './src/testSetup.ts', exclude: ['e2e/**', 'node_modules/**'] },
})
