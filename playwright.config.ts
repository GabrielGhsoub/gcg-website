import { defineConfig, devices } from '@playwright/test'

const LOCAL_URL = 'http://localhost:4173/gcg-website/'
const baseURL = process.env.BASE_URL ?? LOCAL_URL
const isLocal = baseURL === LOCAL_URL
const chromiumPath = process.env.CHROMIUM_PATH

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: chromiumPath ? { executablePath: chromiumPath } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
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
