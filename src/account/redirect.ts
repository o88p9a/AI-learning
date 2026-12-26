/** How a sign-in with a provider ended, read from the address it sent the learner back to. */
export type Redirect = { kind: 'code'; code: string } | { kind: 'cancelled' } | { kind: 'failed' }

const RETURN_KEY = 'ai-learning:return-to'

/** Remembers the page to come back to, since the provider only returns to the site's own address. */
export function rememberPage(): void {
  try {
    sessionStorage.setItem(RETURN_KEY, window.location.hash)
  } catch {
    // They come back to the account page instead.
  }
}

/** Reads the answer once and cleans the address, so that a reload or a shared link does not repeat it. */
export function takeRedirect(): Redirect | null {
  const query = new URLSearchParams(window.location.search)
  const code = query.get('code')
  const error = query.get('error')
  if (!code && !error) return null

  let page: string | null = null
  try {
    page = sessionStorage.getItem(RETURN_KEY)
    sessionStorage.removeItem(RETURN_KEY)
  } catch {
    // See rememberPage.
  }
  window.history.replaceState(null, '', `${window.location.pathname}${page || '#/account'}`)
  if (code) return { kind: 'code', code }
  return { kind: error === 'access_denied' ? 'cancelled' : 'failed' }
}
