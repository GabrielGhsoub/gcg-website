import { expect, test, type Page } from '@playwright/test'

const pages = [
  { path: '', title: 'GCG | Ghoussoub Consulting Group' },
  { path: 'invest', title: 'Invest | Ghoussoub Consulting Group' },
  { path: 'careers', title: 'Careers | Ghoussoub Consulting Group' },
  { path: 'services/tutoring', title: 'Science Tutoring Services | Ghoussoub Consulting Group' },
  { path: 'services/research', title: 'Research & Development | Ghoussoub Consulting Group' },
  { path: 'privacy', title: 'Privacy Policy | GCG | Ghoussoub Consulting Group' },
]

function collectErrors(page: Page): string[] {
  const errors: string[] = []

  page.on('pageerror', (error) => errors.push(`page error: ${error.message}`))
  page.on('response', (response) => {
    // GitHub Pages answers deep links with 404.html before the SPA redirect, so only assets count.
    if (response.status() >= 400 && response.request().resourceType() !== 'document') {
      errors.push(`${response.status()} ${response.url()}`)
    }
  })

  return errors
}

for (const { path, title } of pages) {
  test(`/${path} renders without errors`, async ({ page }) => {
    const errors = collectErrors(page)

    await page.goto(path)

    await expect(page).toHaveTitle(title)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    await expect(page.locator('footer')).toBeAttached()
    expect(errors).toEqual([])
  })
}

test('unknown routes show the not found page', async ({ page }) => {
  await page.goto('this-page-does-not-exist')

  await expect(page).toHaveTitle('Page Not Found | GCG | Ghoussoub Consulting Group')
})

test('mobile menu opens', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')

  await page.goto('')
  await page.getByRole('button', { name: 'Open menu' }).click()

  await expect(page.getByRole('dialog', { name: 'Mobile navigation' })).toBeVisible()
})
