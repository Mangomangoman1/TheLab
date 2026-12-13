import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4332'
export default defineConfig({
  testDir: 'tests',
  timeout: 25000,
  expect: { timeout: 3500 },
  workers: 2,
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4332 --ignore-lock',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
