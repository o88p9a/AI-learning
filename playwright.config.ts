import { defineConfig, devices } from '@playwright/test'

// The address `npm run preview` uses, so a preview that is already open is tested as it is.
const PORT = 4173
// A second build with accounts switched on. e2e/account.spec.ts stands in for the account service.
export const ACCOUNTS_SITE = 'http://localhost:4174/'
export const ACCOUNT_SERVICE = 'https://accounts.example'

/** Opens the built site in a real browser. Run `npm run build` first. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${PORT}/` },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 760 } } },
  ],
  webServer: [
    {
      command: `npm run preview -- --port ${PORT} --strictPort`,
      port: PORT,
      reuseExistingServer: !process.env.CI,
    },
    {
      // Vite refuses a second preview of a project unless it is told that this is meant.
      command: `npx vite build --outDir dist-accounts && npx vite preview --outDir dist-accounts --port 4174 --strictPort --bypass-lock`,
      url: ACCOUNTS_SITE,
      env: { VITE_SUPABASE_URL: ACCOUNT_SERVICE, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' },
    },
  ],
})
