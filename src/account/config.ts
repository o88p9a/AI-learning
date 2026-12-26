export interface AccountConfig {
  url: string
  /** The publishable key. It is public by design: the database rules do the protecting. */
  key: string
}

/** The site's own Supabase project. Set this to null to switch accounts off. */
const PROJECT: AccountConfig | null = {
  url: 'https://umlkysgoxayalhkmgrya.supabase.co',
  key: 'sb_publishable_o_bJj46lOUb6aAHzOkQLnw_db0vvNvx',
}

/** Without a project the site has no accounts and shows no trace of them. */
export function accountConfig(): AccountConfig | null {
  // Another project for a test or for local work: see docs/accounts.md.
  const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  return url && key ? { url, key } : PROJECT
}
