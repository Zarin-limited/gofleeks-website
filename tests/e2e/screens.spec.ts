import { test } from '@playwright/test'

/**
 * Not a check: captures the page at the moments that matter, for design review. CI uploads the
 * folder as the "screens" artifact. Run on its own with: pnpm test:e2e screens
 */
const OUT = 'test-results/screens'
const MOMENTS: Array<[string, string, number]> = [
  ['01-hero', '#top', 0],
  ['02-statement', '#top', 0.7],
  ['03-fleeks', '#fleeks', 0.2],
  ['04-fleekin', '#fleeks', 0.85],
  ['05-fleekers', '#fleekers', 0.55],
  ['06-gofleekers', '#gofleekers', 0.7],
  ['07-launch', '#launch', -1],
]

test('capture key frames', async ({ page }, info) => {
  test.setTimeout(90_000)
  await page.goto('/')
  await page.locator('[data-interactive]').waitFor()
  await page.waitForTimeout(2200) // let the opening lockup finish
  for (const [name, id, share] of MOMENTS) {
    await page.locator(id).evaluate((el, f) => {
      document.documentElement.style.scrollBehavior = 'auto'
      const top = el.getBoundingClientRect().top + window.scrollY
      window.scrollTo(0, f < 0 ? top - 80 : top + Math.max(0, el.offsetHeight - window.innerHeight) * f)
    }, share)
    await page.waitForTimeout(1000)
    await page.screenshot({ path: `${OUT}/${info.project.name}-${name}.png` })
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${OUT}/${info.project.name}-08-footer.png` })
})
