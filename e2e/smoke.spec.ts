import { expect, test, type Page } from '@playwright/test'
import { collectErrors, ready, scrollThrough } from './helpers'

/**
 * For steps that take a while: the form waits about three seconds before it uses a fresh pass,
 * and a busy machine can be slow to load a picture or start a transition.
 */
const PATIENT = { timeout: 20_000 }

const pages: { path: string; title: string; service?: string }[] = [
  { path: '', title: 'Ghoussoub Consulting Group (GCG) | Science education, Beirut' },
  {
    path: 'tutoring/',
    title: 'Science tutoring: physics, maths, chemistry | GCG, Beirut',
    service: 'Science tutoring',
  },
  {
    path: 'vr-in-schools/',
    title: 'VR in schools: virtual reality science lessons | GCG, Beirut',
    service: 'Virtual reality in schools',
  },
  {
    path: 'excellency-program/',
    title: 'Excellency Program: university-level science | GCG, Beirut',
    service: 'Excellency Program',
  },
  {
    path: 'research/',
    title: 'Research and development | GCG, Beirut, Lebanon',
    service: 'Research and development',
  },
  { path: 'contact/', title: 'Contact GCG | Ghoussoub Consulting Group, Beirut' },
  { path: 'privacy/', title: 'Privacy policy | GCG' },
  { path: 'terms/', title: 'Terms of use | GCG' },
]

for (const { path, title, service } of pages) {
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
    // Search engines cut a longer title or description short.
    expect(title.length).toBeLessThanOrEqual(60)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^.{50,155}$/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://gcginnovate.com/${path}`,
    )

    // What search engines are told about the page: who GCG is, and what the page offers.
    const data = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent()) ?? '',
    ) as { '@graph': { '@type': string; name?: string; telephone?: string }[] }
    const told = (type: string) => data['@graph'].find((item) => item['@type'] === type)
    expect(told('EducationalOrganization')?.telephone).toBe('+961 71 223 388')
    expect(told('Service')?.name).toBe(service)
    expect(Boolean(told('BreadcrumbList'))).toBe(path !== '')

    await scrollThrough(page)

    // Asked more than once: Safari's engine can still be fetching the last picture it met.
    const brokenImages = () =>
      page.evaluate(() =>
        Array.from(document.images)
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.src),
      )
    await expect.poll(brokenImages, PATIENT).toEqual([])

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
    await expect(page).toHaveURL(new RegExp(`/${path}$`))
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
  // The new theme arrives inside a view transition, which a busy machine can start late.
  await expect(html).toHaveAttribute('data-theme', 'dark', PATIENT)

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

test('addresses of the previous site lead to the new pages', async ({ page, request }) => {
  await page.goto('services/tutoring')
  await expect(page).toHaveURL(/\/tutoring\/$/)

  await page.goto('careers')
  await expect(page).toHaveURL(/\/contact\/$/)

  // Search engines get a real page that names the new address, not "not found".
  const moved = await request.get('services/tutoring')
  expect(moved.status()).toBe(200)
  expect(await moved.text()).toContain(
    '<link rel="canonical" href="https://gcginnovate.com/tutoring/" />',
  )
})

test('research page links to the learning world prototype', async ({ page }) => {
  await page.goto('research/')
  const link = page.getByRole('link', { name: 'Open the prototype' })
  await expect(link).toHaveAttribute('href', 'https://gabrielghsoub.github.io/gcg-learning-world/')
  await expect(link).toHaveAttribute('target', '_blank')
  // Said to be a prototype in the sentence before the link.
  await expect(page.getByText('Prototype:', { exact: true })).toBeVisible()
})

test('contact page starts with a way to write and a way to call', async ({ page }) => {
  await page.goto('contact/')
  await ready(page)

  await expect(page.getByRole('link', { name: 'Call +961 71 223 388' })).toHaveAttribute(
    'href',
    'tel:+96171223388',
  )
  await page.getByRole('link', { name: 'Write to us' }).click()
  await expect(page.getByRole('heading', { name: 'Send us a message.' })).toBeInViewport()
})

test('contact page gives a thumb enough to hit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')

  await page.goto('contact/')
  await ready(page)

  // A tap anywhere on a card with a link follows that link.
  const cards = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.contact-card a')).map((link) => {
      const card = link.closest('.contact-card')!
      card.scrollIntoView({ block: 'center' })
      const box = card.getBoundingClientRect()
      const corner = document.elementFromPoint(box.right - 6, box.bottom - 6)
      return { height: box.height, wholeCard: corner === link }
    }),
  )
  expect(cards.length).toBe(3)
  for (const card of cards) {
    expect(card.height).toBeGreaterThanOrEqual(44)
    expect(card.wholeCard).toBe(true)
  }

  // The links in the sentence take a tap a little above and below their text.
  const socials = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.contact-socials a')).map((link) => {
      link.scrollIntoView({ block: 'center' })
      const box = link.getBoundingClientRect()
      const x = box.left + box.width / 2
      const reach = (44 - box.height) / 2
      return (
        document.elementFromPoint(x, box.top - reach + 1) === link &&
        document.elementFromPoint(x, box.bottom + reach - 1) === link
      )
    }),
  )
  expect(socials).toEqual([true, true, true])
})

const FORM = 'https://mail.gcginnovate.com/website-contact'

/** Fills in the contact form the way a visitor would. */
async function fillContactForm(page: Page) {
  await page.getByLabel('Your name', { exact: true }).fill('Test Visitor')
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com')
  await page.locator('.contact-topic', { hasText: 'Research' }).click()
  await expect(page.getByRole('radio', { name: 'Research' })).toBeChecked()
  await page.getByLabel('Message', { exact: true }).fill('We would like to discuss a project.')
}

/** Stands in for the mail server: hands out passes and answers each message in turn. */
async function mockMailServer(page: Page, answers: { status: number; json: object }[]) {
  const seen = { passes: 0, messages: [] as URLSearchParams[] }
  await page.route(FORM, async (route) => {
    const headers = { 'Access-Control-Allow-Origin': '*' }
    if (route.request().method() === 'GET') {
      seen.passes += 1
      await route.fulfill({ json: { ok: true, pass: `pass-${seen.passes}` }, headers })
      return
    }
    const answer = answers[Math.min(seen.messages.length, answers.length - 1)]
    seen.messages.push(new URLSearchParams(route.request().postData() ?? ''))
    await route.fulfill({ ...answer, headers })
  })
  return seen
}

const SENT = { status: 200, json: { ok: true } }

const formButtons = [
  { path: 'tutoring/', button: 'Book a free consultation', topic: 'Tutoring', value: 'tutoring' },
  { path: 'vr-in-schools/', button: 'Ask for a demo session', topic: 'VR in schools', value: 'vr' },
  {
    path: 'excellency-program/',
    button: 'Ask about the programme',
    topic: 'Excellency Program',
    value: 'excellency',
  },
  { path: 'research/', button: 'Discuss a project', topic: 'Research', value: 'research' },
]

for (const { path, button, topic, value } of formButtons) {
  test(`the main button of /${path} opens the form with its topic chosen`, async ({ page }) => {
    await mockMailServer(page, [SENT])
    await page.goto(path)
    await ready(page)
    // Set on the first page: it survives only if the form opens without a reload.
    await page.evaluate(() => Object.assign(window, { samePage: true }))

    await page.getByRole('link', { name: button }).first().click()
    await expect(page).toHaveURL(new RegExp(`/contact/\\?topic=${value}#message$`))
    await expect(page.getByRole('radio', { name: topic })).toBeChecked()
    await expect(page.getByRole('heading', { name: 'Send us a message.' })).toBeInViewport()
    expect(await page.evaluate(() => 'samePage' in window)).toBe(true)
  })
}

test('a link with a topic opens the form with it chosen', async ({ page, request }) => {
  const errors = collectErrors(page)
  const seen = await mockMailServer(page, [SENT])

  // The ready-made HTML is the same whatever the address asks for.
  const html = await (await request.get('contact/?topic=vr')).text()
  expect(html).not.toMatch(/<input[^>]*name="topic"[^>]*checked/)

  await page.goto('contact/?topic=vr#message')
  await ready(page)
  await expect(page.getByRole('radio', { name: 'VR in schools' })).toBeChecked()
  await expect(page.getByRole('heading', { name: 'Send us a message.' })).toBeInViewport()
  // A topic that arrives chosen is not the visitor entering the form: no pass is asked yet.
  expect(seen.passes).toBe(0)

  // The visitor can still change it.
  const pass = page.waitForResponse(FORM)
  await page.locator('.contact-topic', { hasText: 'Something else' }).click()
  await expect(page.getByRole('radio', { name: 'Something else' })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'VR in schools' })).not.toBeChecked()
  await (await pass).finished()

  await page.goto('contact/?topic=nonsense')
  await ready(page)
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
  expect(errors).toEqual([])
})

test('contact form sends the message and says thank you', async ({ page }) => {
  const errors = collectErrors(page)
  const seen = await mockMailServer(page, [SENT])

  await page.goto('contact/')
  await ready(page)
  expect(seen.passes).toBe(0)
  await fillContactForm(page)
  await page.getByRole('button', { name: 'Send message' }).click()

  await expect(
    page.getByRole('heading', { name: 'Thank you. Your message is on its way.' }),
  ).toBeFocused(PATIENT)
  const [sent] = seen.messages
  expect(sent.get('name')).toBe('Test Visitor')
  expect(sent.get('email')).toBe('visitor@example.com')
  expect(sent.get('topic')).toBe('research')
  expect(sent.get('website')).toBe('')
  expect(sent.get('pass')).toBe('pass-1')

  await page.getByRole('button', { name: 'Send another message' }).click()
  await expect(page.getByLabel('Your name', { exact: true })).toHaveValue('')
  expect(errors).toEqual([])
})

test('contact form asks for a new pass when the old one no longer counts', async ({ page }) => {
  const refused = { status: 400, json: { ok: false, error: 'pass' } }
  const seen = await mockMailServer(page, [refused, SENT])

  await page.goto('contact/')
  await ready(page)
  await fillContactForm(page)
  await page.getByRole('button', { name: 'Send message' }).click()

  await expect(page.getByRole('heading', { name: /Thank you/ })).toBeFocused(PATIENT)
  expect(seen.messages.map((message) => message.get('pass'))).toEqual(['pass-1', 'pass-2'])
})

test('contact form does not show spam programs where to post', async ({ request }) => {
  const html = await (await request.get('contact/')).text()
  expect(html).toContain('name="message"')
  expect(html).not.toContain('website-contact')
})

test('contact form offers email when it cannot send', async ({ page }) => {
  await page.route(FORM, (route) =>
    route.fulfill({ status: 502, body: 'down', headers: { 'Access-Control-Allow-Origin': '*' } }),
  )

  await page.goto('contact/')
  await ready(page)
  await fillContactForm(page)
  await page.getByRole('button', { name: 'Send message' }).click()

  const alert = page.getByRole('alert').filter({ hasText: 'could not be sent' })
  await expect(alert).toBeVisible()
  const link = alert.getByRole('link', { name: 'send it by email' })
  await expect(link).toHaveAttribute(
    'href',
    /^mailto:contact@gcginnovate\.com\?subject=Website%3A%20Research&body=We%20would/,
  )
})

test('search engine files are served', async ({ request }) => {
  const sitemap = await request.get('sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  const listed = await sitemap.text()
  expect(listed).toContain('https://gcginnovate.com/tutoring/')
  // Old addresses stay out of it, and a date, where there is one, is a day.
  expect(listed).not.toContain('services/')
  for (const [, date] of listed.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  }

  const robots = await request.get('robots.txt')
  expect(robots.ok()).toBe(true)
  expect(await robots.text()).toContain('sitemap.xml')
})
