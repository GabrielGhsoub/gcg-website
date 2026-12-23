import { expect, test, type Page } from '@playwright/test'
import { ready } from './helpers'

const SITE = 'https://gcginnovate.com'

/**
 * Opens the built site under its real address, since only that one is counted, and records what
 * would be sent. Nothing reaches the counter itself.
 */
async function recordHits(page: Page, baseURL: string): Promise<object[]> {
  const hits: object[] = []
  await page.exposeFunction('recordHit', (address: string, body: string) => {
    expect(address).toBe('https://mail.gcginnovate.com/website-visit')
    hits.push(JSON.parse(body))
  })
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })
    navigator.sendBeacon = (address, body) => {
      const record = (window as unknown as { recordHit: (a: string, b: string) => void }).recordHit
      record(String(address), String(body))
      return true
    }
  })
  await page.route(`${SITE}/**`, async (route) => {
    const { pathname, search } = new URL(route.request().url())
    await route.fulfill({
      response: await route.fetch({ url: new URL(pathname + search, baseURL).href }),
    })
  })
  return hits
}

test('a visit is counted once and each page once', async ({ page, baseURL, isMobile }) => {
  const hits = await recordHits(page, baseURL!)

  await page.goto(`${SITE}/tutoring/?utm_source=Flyer`, {
    referer: 'https://www.google.com/search?q=physics+tutor+beirut',
  })
  await ready(page)
  const first = {
    p: '/tutoring/',
    v: 1,
    r: 'google.com',
    w: isMobile ? 'phone' : 'desktop',
    c: 'flyer',
  }
  await expect.poll(() => hits).toEqual([first])

  // On to another page of the site: shown, but not a new visit.
  await page.getByRole('contentinfo').getByRole('link', { name: 'Research' }).click()
  await expect(page).toHaveURL(`${SITE}/research/`)
  await expect.poll(() => hits).toEqual([first, { p: '/research/' }])

  await page.reload()
  await ready(page)
  await expect.poll(() => hits).toEqual([first, { p: '/research/' }, { p: '/research/' }])
})

test('counting saves nothing in the browser', async ({ page, baseURL, context }) => {
  const hits = await recordHits(page, baseURL!)
  await page.goto(`${SITE}/`)
  await ready(page)
  await expect.poll(() => hits.length).toBe(1)
  expect(hits[0]).not.toHaveProperty('r')

  expect(await context.cookies()).toEqual([])
  const saved = await page.evaluate(() => [
    ...Object.keys(localStorage),
    ...Object.keys(sessionStorage),
  ])
  // What the privacy policy lists: the theme, the paused motion, the lab notebook.
  expect(saved.filter((key) => !['gcg-theme', 'gcg-motion', 'gcg-lab'].includes(key))).toEqual([])
})

test('a message is counted without anything about it', async ({ page, baseURL }) => {
  const hits = await recordHits(page, baseURL!)
  await page.route('https://mail.gcginnovate.com/website-contact', (route) =>
    route.fulfill({
      json: { ok: true, pass: 'pass-1' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  )
  await page.goto(`${SITE}/contact/`)
  await ready(page)
  await page.getByLabel('Your name', { exact: true }).fill('Test Visitor')
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com')
  await page.getByLabel('Message', { exact: true }).fill('We would like to discuss a project.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect.poll(() => hits.at(-1), { timeout: 15_000 }).toEqual({ e: 'contact-sent' })
  expect(hits).toHaveLength(2)
})

test('copies of the site on other addresses are not counted', async ({ page, baseURL }) => {
  const hits = await recordHits(page, baseURL!)
  await page.goto('contact/')
  await ready(page)
  await page.getByRole('contentinfo').getByRole('link', { name: 'Research' }).click()
  await expect(page).toHaveURL(/\/research\/$/)
  expect(hits).toEqual([])
})
