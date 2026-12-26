import { expect, test, type Page } from '@playwright/test'
import { ACCOUNT_SERVICE, ACCOUNTS_SITE } from '../playwright.config'

test.use({ baseURL: ACCOUNTS_SITE })

const DANA = {
  id: '00000000-0000-4000-8000-00000000000a',
  aud: 'authenticated',
  email: 'dana@example.com',
  user_metadata: { full_name: 'Dana Example' },
}

type Row = Record<string, unknown>

/** Answers the way Supabase does, from memory. Returns its tables and what was asked of it. */
async function serveAccounts(page: Page) {
  const tables: Record<string, Row[]> = { sections_read: [], quiz_attempts: [], study_sessions: [] }
  const calls: string[] = []
  await page.route(`${ACCOUNT_SERVICE}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
    if (request.method() === 'OPTIONS') return route.fulfill({ headers })
    calls.push(`${request.method()} ${url.pathname}`)
    const json = (body: unknown) => route.fulfill({ json: body, headers })

    if (url.pathname === '/auth/v1/settings')
      return json({ external: { google: true, facebook: true, github: false } })
    // Google says yes at once.
    if (url.pathname === '/auth/v1/authorize')
      return route.fulfill({ status: 302, headers: { location: `${url.searchParams.get('redirect_to')}?code=abc` } })
    if (url.pathname === '/auth/v1/token')
      return json({
        access_token: 'header.e30.signature',
        refresh_token: 'refresh',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: DANA,
      })
    const table = tables[url.pathname.replace('/rest/v1/', '')]
    if (table && request.method() === 'POST') table.push(...(request.postDataJSON() as Row[]))
    return json(table ?? null)
  })
  return { tables, calls }
}

const fits = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function takeQuiz(page: Page) {
  await page.goto('#/rag/quiz')
  const quiz = page.locator('.quiz')
  await expect(quiz.locator('.options')).toBeVisible()
  while (await quiz.locator('.options').count()) {
    await quiz.locator('.option').first().click()
    await quiz.locator('> .button').click()
  }
  await expect(quiz.getByText(/You got \d of \d/)).toBeVisible()
}

test('without signing in, scores are saved and nothing is sent', async ({ page }) => {
  const { calls } = await serveAccounts(page)
  await takeQuiz(page)
  await page.goto('#/progress')
  await expect(page.getByRole('link', { name: 'sign in', exact: true })).toBeVisible()
  await expect(page.getByText('No quiz taken yet')).toHaveCount(0)
  expect(calls).toEqual([])
})

test('signing in moves the scores into the account, and signing out clears the browser', async ({ page }) => {
  const { tables } = await serveAccounts(page)
  await takeQuiz(page)

  await page.getByRole('banner').getByRole('link', { name: 'Sign in' }).click()
  await expect(page.getByRole('button', { name: 'Continue with Facebook' })).toBeVisible()
  // Not switched on in the service, so not offered.
  await expect(page.getByRole('button', { name: 'Continue with GitHub' })).toHaveCount(0)
  expect(await fits(page)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Continue with Google' }).click()

  await expect(page.getByText('All your progress is saved in your account.')).toBeVisible()
  await expect(page).toHaveURL(`${ACCOUNTS_SITE}#/account`)
  expect(tables.quiz_attempts).toMatchObject([{ user_id: DANA.id, lesson_id: 'rag' }])
  expect(await fits(page)).toBeLessThanOrEqual(0)

  await page.reload()
  await expect(page.getByRole('banner').getByRole('link', { name: 'Your account, Dana Example' })).toBeVisible()

  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByText('You are signed out.')).toBeVisible()
  await expect.poll(() => page.evaluate(() => localStorage.length)).toBe(0)
})

test('study sessions show up on the progress page', async ({ page }) => {
  await page.clock.install()
  const { tables } = await serveAccounts(page)
  await page.goto('#/account')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page.getByText('All your progress is saved in your account.')).toBeVisible()

  await page.goto('#/agents')
  await expect(page.locator('h1').first()).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.clock.runFor(120_000)
  await expect.poll(() => tables.study_sessions?.length).toBeGreaterThan(0)

  await page.goto('#/progress')
  const study = page.locator('.study')
  await expect(study.getByText('of the last 14 days')).toBeVisible()
  await expect(study.getByRole('link', { name: 'What an AI agent is' })).toBeVisible()
  expect(await fits(page)).toBeLessThanOrEqual(0)
})

test('the privacy page needs no script', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(`${ACCOUNTS_SITE}privacy.html`)
  await expect(page.getByRole('heading', { name: 'Delete your data' })).toBeVisible()
  await context.close()
})
