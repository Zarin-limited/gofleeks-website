import { defineConfig, devices } from '@playwright/test'

// Tests run against the prerendered static output, not the dev server.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: 'node scripts/serve-static.mjs 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, ...(process.env.CHROME ? { launchOptions: { executablePath: process.env.CHROME } } : {}) } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'], ...(process.env.CHROME ? { launchOptions: { executablePath: process.env.CHROME } } : {}) } },
  ],
})
