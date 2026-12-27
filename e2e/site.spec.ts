import { expect, test, type Page } from '@playwright/test'

// These tests are not about accounts, so they leave the live account service alone.
test.beforeEach(({ page }) => page.route('https://*.supabase.co/**', (route) => route.abort()))

/** Everything the browser complains about while a page is open. */
function complaints(page: Page) {
  const list: string[] = []
  page.on('pageerror', (error) => list.push(error.message))
  page.on('console', (message) => {
    // Videos and other sites may be out of reach where the tests run.
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource'))
      list.push(message.text())
  })
  return list
}

/** Every page that can be reached by following links, without the links to a section. */
async function linkedRoutes(page: Page) {
  const links = await page
    .locator('a[href^="#/"]')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href') ?? ''))
  return links.map((href) => {
    const [first, second] = href.slice(2).split('/')
    return first === 'path' && second ? `#/path/${second}` : `#/${first}`
  })
}

/** Too wide a page can be dragged sideways on a phone. */
async function expectToFit(page: Page, what: string) {
  const spare = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect.soft(spare, `${what} is wider than the screen`).toBeLessThanOrEqual(0)
}

test('every page opens, fits the screen and logs no error', async ({ page }) => {
  test.setTimeout(120_000)
  const errors = complaints(page)
  const seen = new Set<string>()
  const queue = ['#/']

  for (let route = queue.shift(); route !== undefined; route = queue.shift()) {
    if (seen.has(route)) continue
    seen.add(route)
    await page.goto(route)
    await expect(page.locator('h1').first(), route).toBeVisible()
    await expect(page.getByText('There is no page at this address'), route).toHaveCount(0)
    await expectToFit(page, route)
    const examples = page.getByRole('tab', { name: 'Real-world example' })
    await examples.evaluateAll((tabs) => tabs.forEach((tab) => (tab as HTMLElement).click()))
    await expect(page.locator('figure:not(:has(.case-intro))'), route).toHaveCount(0)
    await expectToFit(page, `${route} with its examples`)
    queue.push(...(await linkedRoutes(page)))
  }

  expect(seen.size).toBeGreaterThan(30)
  expect(errors).toEqual([])
})

test('a diagram plays, moves data and opens', async ({ page }) => {
  await page.goto('#/agents')
  const diagram = page.locator('.steps-box').filter({ has: page.locator('.player') }).first()
  await diagram.scrollIntoViewIfNeeded()
  await diagram.getByRole('button', { name: 'Next' }).click()
  await expect(diagram.locator('.player-count')).toHaveText(/^2 of/)
  await expect
    .poll(() => diagram.locator('.packet').first().evaluate((dot) => dot.getAnimations().length))
    .toBeGreaterThan(0)

  await diagram.locator('.sys-node.opens').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('stays still when the reader asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('#/agents')
  await page.locator('.steps-box').first().scrollIntoViewIfNeeded()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})

test('search finds a lesson and opens it', async ({ page }) => {
  await page.goto('#/')
  await page.getByRole('button', { name: /search/i }).first().click()
  await page.keyboard.type('vector search')
  await page.keyboard.press('Enter')
  await expect(page).not.toHaveURL(/#\/$/)
  await expect(page.locator('h1').first()).toBeVisible()
})

test('an unknown address leads back to the course', async ({ page }) => {
  await page.goto('#/no-such-page')
  await expect(page.locator('h1')).toBeVisible()
  await page.locator('main').getByRole('link').first().click()
  await expect(page).not.toHaveURL(/no-such-page/)
})

test('an interview question is answered aloud, compared and saved', async ({ page }) => {
  const errors = complaints(page)
  // Test browsers have no speech service, so this one “hears” a fixed sentence.
  await page.addInitScript(() => {
    class Recognition extends EventTarget {
      onresult?: (event: unknown) => void
      onend?: () => void
      start() {
        setTimeout(() => this.onresult?.({ results: [[{ transcript: 'the model asks and my code runs it' }]] }), 50)
      }
      stop() {
        this.onend?.()
      }
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Recognition, webkitSpeechRecognition: Recognition })
  })
  await page.goto('#/interview/tool-call')
  await page.getByRole('button', { name: 'Answer aloud' }).click()
  await expect(page.getByRole('textbox')).toHaveValue('the model asks and my code runs it')
  await page.getByRole('button', { name: 'Stop', exact: true }).click()
  await page.getByRole('button', { name: 'Compare with the model answer' }).click()
  await page.getByRole('checkbox').first().check()
  await page.getByRole('button', { name: 'Save my score' }).click()

  const spare = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(spare).toBeLessThanOrEqual(0)
  await page.getByRole('link', { name: 'All questions' }).click()
  await expect(page.getByText('1 of 4 points')).toBeVisible()
  expect(errors).toEqual([])
})
