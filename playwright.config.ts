import { defineConfig, devices } from '@playwright/test'

const LOCAL_URL = 'http://localhost:4173/'
const baseURL = process.env.BASE_URL ?? LOCAL_URL
const isLocal = baseURL === LOCAL_URL
// A Chromium that is already on the machine, where Playwright's own is not installed.
const chromium = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: chromium } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions: chromium } },
    // Safari's engine at iPhone size. It needs `npx playwright install webkit`, so it runs
    // where WEBKIT is set (the pipelines) and is left out elsewhere.
    ...(process.env.WEBKIT ? [{ name: 'iphone', use: { ...devices['iPhone 14'] } }] : []),
  ],
  webServer: isLocal
    ? {
        command: 'npm run preview -- --port 4173 --strictPort',
        url: LOCAL_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      }
    : undefined,
})
