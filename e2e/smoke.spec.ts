import { expect, test, type Page } from '@playwright/test'

const pages = [
  { path: '', title: 'GCG | Ghoussoub Consulting Group, science education and research' },
  { path: 'tutoring/', title: 'Science tutoring: physics, maths, chemistry, biology | GCG' },
  { path: 'vr-in-schools/', title: 'VR in schools: virtual reality for science lessons | GCG' },
  {
    path: 'excellency-program/',
    title: 'Excellency Program: two weeks of university-level science | GCG',
  },
  { path: 'research/', title: 'Research and development | GCG' },
  { path: 'contact/', title: 'Contact GCG | Ghoussoub Consulting Group' },
  { path: 'privacy/', title: 'Privacy policy | GCG' },
  { path: 'terms/', title: 'Terms of use | GCG' },
]

/** Collects script errors, console errors and failed requests while a page is used. */
function collectErrors(page: Page): string[] {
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
async function ready(page: Page) {
  await expect(page.locator('html[data-app="ready"]')).toBeAttached()
}

/** Scrolls through the whole page so lazy images load and every section is revealed. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((resolve) => setTimeout(resolve, 40))
    }
  })
  await page.waitForLoadState('networkidle')
}

for (const { path, title } of pages) {
  test(`/${path} renders without errors`, async ({ page }) => {
    const errors = collectErrors(page)

    const response = await page.goto(path)
    expect(response?.status()).toBe(200)

    // The page is complete in the HTML itself, before any script has run.
    const html = (await response?.text()) ?? ''
    expect(html).toContain('<h1')
    expect(html).toContain('data-prerendered=')

    await ready(page)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeAttached()
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://gabrielghsoub.github.io/gcg-website/${path}`,
    )

    await scrollThrough(page)

    const brokenImages = await page.evaluate(() =>
      Array.from(document.images)
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => image.src),
    )
    expect(brokenImages).toEqual([])

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'page must not scroll sideways').toBeLessThanOrEqual(0)

    expect(errors).toEqual([])
  })
}

test('desktop navigation reaches every service page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only')

  await page.goto('')
  await ready(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  // Set on the first page: it survives only if the next pages open without a reload.
  await page.evaluate(() => Object.assign(window, { samePage: true }))

  const pages = [
    { name: 'Tutoring', path: 'tutoring/', title: 'Science tutoring' },
    { name: 'VR in schools', path: 'vr-in-schools/', title: 'VR in schools' },
    { name: 'Excellency Program', path: 'excellency-program/', title: 'Excellency Program' },
    { name: 'Research', path: 'research/', title: 'Research and development' },
  ]

  for (const { name, path, title } of pages) {
    await nav.getByRole('link', { name }).click()
    await expect(page).toHaveURL(new RegExp(`/gcg-website/${path}$`))
    await expect(nav.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
    await expect(page).toHaveTitle(new RegExp(`^${title}`))
    await expect(page.locator('h1')).toBeVisible()
  }

  expect(await page.evaluate(() => 'samePage' in window)).toBe(true)
})

test('mobile menu opens, closes and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')

  await page.goto('')
  await ready(page)
  const open = page.getByRole('button', { name: 'Open menu' })
  const menu = page.getByRole('dialog', { name: 'Menu' })

  await open.click()
  await expect(menu).toBeVisible()

  await menu.getByRole('button', { name: 'Close menu' }).click()
  await expect(menu).toBeHidden()
  await expect(open).toHaveAttribute('aria-expanded', 'false')

  await open.click()
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()

  await open.click()
  await menu.getByRole('link', { name: 'VR in schools' }).click()
  await expect(page).toHaveURL(/\/vr-in-schools\/$/)
  await expect(page.locator('h1')).toBeVisible()
})

test('theme toggle switches and remembers the theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('')
  await ready(page)
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(html).toHaveAttribute('data-theme', 'dark')

  await page.goto('contact/')
  await ready(page)
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
})

test('dark system setting gives the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('')

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('unknown addresses show the not found page', async ({ page }) => {
  const response = await page.goto('this-page-does-not-exist/')

  expect(response?.status()).toBe(404)
  await ready(page)
  await expect(page).toHaveTitle('Page not found | GCG')
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toBeVisible()
})

test('addresses of the previous site lead to the new pages', async ({ page }) => {
  await page.goto('services/tutoring')
  await expect(page).toHaveURL(/\/gcg-website\/tutoring\/$/)

  await page.goto('careers')
  await expect(page).toHaveURL(/\/gcg-website\/contact\/$/)
})

test('search engine files are served', async ({ request }) => {
  const sitemap = await request.get('sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain('https://gabrielghsoub.github.io/gcg-website/tutoring/')

  const robots = await request.get('robots.txt')
  expect(robots.ok()).toBe(true)
  expect(await robots.text()).toContain('sitemap.xml')
})
