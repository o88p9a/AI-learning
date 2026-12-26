export interface AccountConfig {
  url: string
  /** The publishable key. It is public by design: the database rules do the protecting. */
  key: string
}

/** Set when the site is built. Without them the site has no accounts and shows no trace of them. */
export function accountConfig(): AccountConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  return url && key ? { url, key } : null
}
