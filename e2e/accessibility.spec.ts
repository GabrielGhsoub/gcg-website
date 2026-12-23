import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ready, scrollThrough } from './helpers'

const paths = [
  '',
  'tutoring/',
  'vr-in-schools/',
  'excellency-program/',
  'research/',
  'contact/',
  'privacy/',
  'terms/',
  'this-page-does-not-exist/',
]

/**
 * Every page, in both themes, is checked by axe for the problems that keep people out: text
 * that cannot be read against its background, controls without a name, broken structure.
 * Motion is reduced so each block is judged as it ends up, not halfway through its entrance.
 */
for (const scheme of ['light', 'dark'] as const) {
  for (const path of paths) {
    test(`/${path} has no serious accessibility problem (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.goto(path)
      await ready(page)
      await scrollThrough(page)
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))

      const { violations } = await new AxeBuilder({ page }).analyze()
      const serious = violations
        .filter((problem) => problem.impact === 'serious' || problem.impact === 'critical')
        .map((problem) => ({
          rule: problem.id,
          help: problem.help,
          where: problem.nodes.map((node) => node.target.join(' ')),
        }))
      expect(serious).toEqual([])
    })
  }
}
