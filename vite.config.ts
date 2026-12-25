import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset URLs plus hash routing mean the build works under any path,
  // including https://<user>.github.io/<repo>/, without knowing the repo name.
  base: './',
  plugins: [react()],
  test: { environment: 'jsdom' },
})
