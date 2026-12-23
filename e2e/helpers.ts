import { expect, type Page } from '@playwright/test'

/** Collects script errors, console errors and failed requests while a page is used. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = []

  page.on('pageerror', (error) => errors.push(`page error: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console error: ${message.text()}`)
  })
  page.on('requestfailed', (request) => errors.push(`failed: ${request.url()}`))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })

  return errors
}

/** Waits until the page's HTML has been taken over by the app, so clicks and menus work. */
export async function ready(page: Page) {
  await expect(page.locator('html[data-app="ready"]')).toBeAttached()
}

/** Scrolls through the whole page so lazy images load and every section is revealed. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((resolve) => setTimeout(resolve, 40))
    }
  })
  await page.waitForLoadState('networkidle')
}
