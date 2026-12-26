import { createClient, isAuthRetryableFetchError, type User } from '@supabase/supabase-js'
import { emptyProgress, type Progress } from '../lib/progress'
import { PROVIDERS, type AccountApi, type Learner } from './api'
import type { AccountConfig } from './config'
import type { StudySession } from './study'

// Rows as the browser sends and gets them. The tables are in supabase/migrations.
interface SectionRow {
  lesson_id: string
  section_id: string
}
interface AttemptRow {
  lesson_id: string
  taken_at: string
  score: number
  total: number
  missed: string[]
}
interface SessionRow {
  id: string
  started_at: string
  last_active_at: string
  active_seconds: number
  pages: string[]
}

/** Supabase returns at most this many rows per request, unless the project allows more. */
const PAGE_ROWS = 1000
/** Enough for months of history. */
const RECENT_SESSIONS = 200

/** Loaded on demand, so visitors who do not sign in never download it. */
export function connect({ url, key }: AccountConfig): AccountApi {
  const client = createClient(url, key, {
    auth: {
      flowType: 'pkce',
      storageKey: 'ai-learning:auth',
      // redirect.ts reads the address, because the site keeps its own route in the hash.
      detectSessionInUrl: false,
    },
  })

  /** All rows of a request, page by page. */
  async function all<Row>(
    request: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>,
  ): Promise<Row[]> {
    const rows: Row[] = []
    for (;;) {
      const { data, error } = await request(rows.length, rows.length + PAGE_ROWS - 1)
      if (error) throw error
      rows.push(...((data ?? []) as Row[]))
      if (!data || data.length < PAGE_ROWS) return rows
    }
  }

  return {
    async providers() {
      const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      if (!response.ok) throw new Error(`The account service answered ${response.status}.`)
      const { external } = (await response.json()) as { external: Record<string, boolean> }
      return PROVIDERS.map(({ id }) => id).filter((id) => external[id])
    },

    async signIn(provider) {
      const { error } = await client.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin + window.location.pathname,
          // On a shared computer, do not pick the last Google account without asking.
          ...(provider === 'google' && { queryParams: { prompt: 'select_account' } }),
        },
      })
      if (error) throw error
    },

    async finishSignIn(code) {
      const { data, error } = await client.auth.exchangeCodeForSession(code)
      if (error) throw error
      return toLearner(data.user)
    },

    async learner() {
      const { data, error } = await client.auth.getSession()
      if (isAuthRetryableFetchError(error)) throw error
      return data.session && toLearner(data.session.user)
    },

    onSignedOut(listener) {
      client.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') listener()
      })
    },

    async signOut() {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) throw error
    },

    async deleteAccount() {
      const { error } = await client.rpc('delete_account')
      if (error) throw error
    },

    async loadProgress(learnerId) {
      const [sections, attempts] = await Promise.all([
        all<SectionRow>((from, to) =>
          client
            .from('sections_read')
            .select('lesson_id, section_id')
            .eq('user_id', learnerId)
            .order('lesson_id')
            .order('section_id')
            .range(from, to),
        ),
        all<AttemptRow>((from, to) =>
          client
            .from('quiz_attempts')
            .select('lesson_id, taken_at, score, total, missed')
            .eq('user_id', learnerId)
            .order('taken_at')
            .order('lesson_id')
            .range(from, to),
        ),
      ])
      return toProgress(sections, attempts)
    },

    async addProgress(learnerId, progress) {
      const lessons = Object.entries(progress.lessons)
      const sections = lessons.flatMap(([lesson_id, lesson]) =>
        lesson.sections.map((section_id) => ({ user_id: learnerId, lesson_id, section_id })),
      )
      const attempts = lessons.flatMap(([lesson_id, lesson]) =>
        lesson.attempts.map(({ at, score, total, missed }) => ({
          user_id: learnerId,
          lesson_id,
          taken_at: at,
          score,
          total,
          missed,
        })),
      )
      // Rows that another device has already sent are skipped.
      if (sections.length) {
        const { error } = await client.from('sections_read').upsert(sections, {
          onConflict: 'user_id,lesson_id,section_id',
          ignoreDuplicates: true,
        })
        if (error) throw error
      }
      if (attempts.length) {
        const { error } = await client.from('quiz_attempts').upsert(attempts, {
          onConflict: 'user_id,lesson_id,taken_at',
          ignoreDuplicates: true,
        })
        if (error) throw error
      }
    },

    async loadSessions(learnerId) {
      const { data, error } = await client
        .from('study_sessions')
        .select('id, started_at, last_active_at, active_seconds, pages')
        .eq('user_id', learnerId)
        .order('started_at', { ascending: false })
        .limit(RECENT_SESSIONS)
      if (error) throw error
      return (data as SessionRow[]).map(toSession)
    },

    async saveSessions(learnerId, sessions) {
      const { error } = await client.from('study_sessions').upsert(
        sessions.map(({ id, startedAt, lastActiveAt, activeSeconds, pages }) => ({
          user_id: learnerId,
          id,
          started_at: startedAt,
          last_active_at: lastActiveAt,
          active_seconds: activeSeconds,
          pages,
        })),
        { onConflict: 'user_id,id' },
      )
      if (error) throw error
    },
  }
}

function toLearner({ id, email, user_metadata: about }: User): Learner {
  const name = [about.full_name, about.name, about.user_name, email].find(
    (value): value is string => typeof value === 'string' && value !== '',
  )
  return { id, name: name ?? 'Learner', email: email || undefined }
}

/** Postgres writes times its own way, and the time identifies an attempt. */
const iso = (time: string) => new Date(time).toISOString()

function toProgress(sections: readonly SectionRow[], attempts: readonly AttemptRow[]): Progress {
  const progress = emptyProgress()
  const lesson = (id: string) => (progress.lessons[id] ??= { sections: [], attempts: [] })
  for (const { lesson_id, section_id } of sections) lesson(lesson_id).sections.push(section_id)
  for (const { lesson_id, taken_at, score, total, missed } of attempts)
    lesson(lesson_id).attempts.push({ at: iso(taken_at), score, total, missed })
  return progress
}

const toSession = (row: SessionRow): StudySession => ({
  id: row.id,
  startedAt: iso(row.started_at),
  lastActiveAt: iso(row.last_active_at),
  activeSeconds: row.active_seconds,
  pages: row.pages,
})
