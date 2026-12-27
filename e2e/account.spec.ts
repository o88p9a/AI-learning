import { expect, test, type Page } from '@playwright/test'
import { ACCOUNT_SERVICE, ACCOUNTS_SITE } from '../playwright.config'

test.use({ baseURL: ACCOUNTS_SITE })

const DANA = {
  id: '00000000-0000-4000-8000-00000000000a',
  aud: 'authenticated',
  email: 'dana@example.com',
  app_metadata: { providers: ['email'] },
  user_metadata: {},
}
const PASSWORD = 'correct horse'

type Row = Record<string, unknown>

/** The token in the link of the email about a forgotten password. */
const RESET_TOKEN = 'pkce_5f2c'

/** Answers the way Supabase does, from memory. Returns its tables and what was asked of it. */
async function serveAccounts(page: Page, google = false) {
  const passwords = new Map<string, string>()
  const tables: Record<string, Row[]> = { sections_read: [], quiz_attempts: [], study_sessions: [] }
  const calls: string[] = []
  let resetFor: string | undefined
  await page.route(`${ACCOUNT_SERVICE}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
    if (request.method() === 'OPTIONS') return route.fulfill({ headers })
    calls.push(`${request.method()} ${url.pathname}`)
    const json = (body: unknown) => route.fulfill({ json: body, headers })

    if (url.pathname === '/auth/v1/settings')
      return json({ external: { email: true, google, facebook: false }, mailer_autoconfirm: true })
    if (url.pathname === '/auth/v1/signup' || url.searchParams.get('grant_type') === 'password') {
      const { email, password } = request.postDataJSON() as { email: string; password: string }
      const known = passwords.get(email)
      const refuse = (code: string) => route.fulfill({ status: 400, json: { error_code: code, msg: code }, headers })
      if (url.pathname === '/auth/v1/signup') {
        if (known) return refuse('user_already_exists')
        passwords.set(email, password)
      } else if (known !== password) return refuse('invalid_credentials')
      return json(session())
    }
    if (url.pathname === '/auth/v1/recover') {
      resetFor = (request.postDataJSON() as { email: string }).email
      return json({})
    }
    if (url.pathname === '/auth/v1/verify') {
      const { token_hash } = request.postDataJSON() as { token_hash: string }
      if (!resetFor || token_hash !== RESET_TOKEN)
        return route.fulfill({ status: 403, json: { error_code: 'otp_expired', msg: 'expired' }, headers })
      return json(session())
    }
    if (url.pathname === '/auth/v1/user' && request.method() === 'PUT') {
      const { password } = request.postDataJSON() as { password: string }
      if (passwords.get(resetFor!) === password)
        return route.fulfill({ status: 422, json: { error_code: 'same_password', msg: 'same' }, headers })
      passwords.set(resetFor!, password)
      // Each link works once.
      resetFor = undefined
      return json(DANA)
    }
    // Google says yes at once.
    if (url.pathname === '/auth/v1/authorize')
      return route.fulfill({ status: 302, headers: { location: `${url.searchParams.get('redirect_to')}?code=abc` } })
    if (url.pathname === '/auth/v1/token')
      return json(session())
    const table = tables[url.pathname.replace('/rest/v1/', '')]
    if (table && request.method() === 'POST') table.push(...(request.postDataJSON() as Row[]))
    return json(table ?? null)
  })
  return { tables, calls }
}

const session = () => ({
  access_token: 'header.e30.signature',
  refresh_token: 'refresh',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: DANA,
})

const SAVED = 'All your progress is saved in your account.'

async function createAccount(page: Page) {
  await page.getByRole('button', { name: 'I am new here' }).click()
  await page.getByLabel('Email').fill(DANA.email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(SAVED)).toBeVisible()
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

test('an account takes over the scores, and signing out clears the browser', async ({ page }) => {
  const { tables } = await serveAccounts(page)
  await takeQuiz(page)

  await page.getByRole('banner').getByRole('link', { name: 'Sign in' }).click()
  await expect(page.getByLabel('Email')).toBeVisible()
  // Not switched on in the service, so not offered.
  await expect(page.getByRole('button', { name: /Continue with/ })).toHaveCount(0)
  expect(await fits(page)).toBeLessThanOrEqual(0)
  await createAccount(page)
  expect(tables.quiz_attempts).toMatchObject([{ user_id: DANA.id, lesson_id: 'rag' }])
  expect(await fits(page)).toBeLessThanOrEqual(0)

  await page.reload()
  await expect(page.getByRole('banner').getByRole('link', { name: `Your account, ${DANA.email}` })).toBeVisible()

  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByText('You are signed out.')).toBeVisible()
  await expect.poll(() => page.evaluate(() => localStorage.length)).toBe(0)

  await page.getByLabel('Email').fill(DANA.email)
  await page.getByLabel('Password', { exact: true }).fill('something else')
  await page.keyboard.press('Enter')
  await expect(page.getByText('The email address or the password is not right.')).toBeVisible()
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.keyboard.press('Enter')
  await expect(page.getByText(SAVED)).toBeVisible()
})

test('a forgotten password is replaced through the link in an email', async ({ page }) => {
  await serveAccounts(page)
  await page.goto('#/account')
  await createAccount(page)
  await page.getByRole('button', { name: 'Sign out' }).click()

  await page.getByRole('link', { name: 'Forgot your password?' }).click()
  await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible()
  await page.getByLabel('Email').fill(DANA.email)
  await page.getByRole('button', { name: 'Send the link' }).click()
  await expect(page.getByText(`If ${DANA.email} has an account`)).toBeVisible()
  expect(await fits(page)).toBeLessThanOrEqual(0)

  await page.goto(`#/account/reset/${RESET_TOKEN}`)
  const password = page.getByLabel('New password', { exact: true })
  await password.fill(PASSWORD)
  await page.keyboard.press('Enter')
  await expect(page.getByText('This is already your password.')).toBeVisible()
  expect(await fits(page)).toBeLessThanOrEqual(0)
  await password.fill('battery staple')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Your new password is saved')).toBeVisible()
  await expect(page.getByText(SAVED)).toBeVisible()
  await expect(page).toHaveURL(`${ACCOUNTS_SITE}#/account`)

  await page.goto(`#/account/reset/${RESET_TOKEN}`)
  await password.fill('another one')
  await page.keyboard.press('Enter')
  await expect(page.getByText('This link was used already')).toBeVisible()
})

test('signing in through another account comes back to the site', async ({ page }) => {
  await serveAccounts(page, true)
  await page.goto('#/account')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page.getByText(SAVED)).toBeVisible()
  await expect(page).toHaveURL(`${ACCOUNTS_SITE}#/account`)
})

test('study sessions show up on the progress page', async ({ page }) => {
  await page.clock.install()
  const { tables } = await serveAccounts(page)
  await page.goto('#/account')
  await createAccount(page)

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
