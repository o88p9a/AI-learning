/** A stretch of studying without a long break. Only recorded for learners who are signed in. */
export interface StudySession {
  id: string
  startedAt: string
  lastActiveAt: string
  /** Time with the page on screen and in use, so without the breaks. */
  activeSeconds: number
  /** The first part of the address of each lesson and page opened. */
  pages: string[]
}

export const TICK_SECONDS = 15
/** Reading needs no clicks, but after this long without any the learner has probably left. */
const IDLE_MS = 3 * 60_000
/** After a longer break, a new session starts. */
const BREAK_MS = 30 * 60_000
const MOST_PAGES = 100

/** Adds a stretch of activity to the last session, or starts a new one after a break. */
export function extend(
  sessions: readonly StudySession[],
  now: Date,
  seconds: number,
  page: string | undefined,
): StudySession[] {
  const last = sessions.at(-1)
  const pages = page ? [page] : []
  if (!last || now.getTime() - Date.parse(last.lastActiveAt) > BREAK_MS) {
    const startedAt = new Date(now.getTime() - seconds * 1000).toISOString()
    const id = crypto.randomUUID()
    return [...sessions, { id, startedAt, lastActiveAt: now.toISOString(), activeSeconds: seconds, pages }]
  }
  return [
    ...sessions.slice(0, -1),
    {
      ...last,
      lastActiveAt: now.toISOString(),
      activeSeconds: last.activeSeconds + seconds,
      pages: [...new Set([...last.pages, ...pages])].slice(0, MOST_PAGES),
    },
  ]
}

/** Calls back every few seconds while the learner is using the page. Returns a function that stops it. */
export function watchActivity(onActive: (now: Date, seconds: number) => void): () => void {
  let lastSign = Date.now()
  const sign = () => {
    lastSign = Date.now()
  }
  const signs = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'hashchange'] as const
  for (const name of signs) window.addEventListener(name, sign, { passive: true, capture: true })
  const timer = setInterval(() => {
    if (document.visibilityState === 'visible' && Date.now() - lastSign < IDLE_MS)
      onActive(new Date(), TICK_SECONDS)
  }, TICK_SECONDS * 1000)
  return () => {
    clearInterval(timer)
    for (const name of signs) window.removeEventListener(name, sign, { capture: true })
  }
}

/** Sessions that may not have reached the account yet, shared by the tabs of this browser. */
export class SessionLog {
  constructor(private readonly key: string) {}

  read(): StudySession[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(this.key) ?? '[]')
      return Array.isArray(saved) ? (saved as StudySession[]) : []
    } catch {
      return []
    }
  }

  write(sessions: readonly StudySession[]): void {
    try {
      localStorage.setItem(this.key, JSON.stringify(sessions))
    } catch {
      // Without storage there is no sign-in either, so nothing is lost that was promised.
    }
  }

  /** Forgets what the account has, except the last session, which can still grow. */
  forget(saved: readonly StudySession[]): void {
    const done = new Set(saved.map(version))
    this.write(this.read().filter((session, i, all) => i === all.length - 1 || !done.has(version(session))))
  }
}

export const version = ({ id, lastActiveAt }: StudySession): string => `${id} ${lastActiveAt}`

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  if (minutes < 1) return seconds > 0 ? 'Under 1 min' : '0 min'
  if (minutes < 60) return `${minutes} min`
  const rest = minutes % 60
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`
}

/** Active time per calendar day, for the last `days` days up to today, oldest first. */
export function timePerDay(sessions: readonly StudySession[], days: number, today: Date) {
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - i))
    const seconds = sessions
      .filter(({ startedAt }) => new Date(startedAt).toDateString() === day.toDateString())
      .reduce((sum, { activeSeconds }) => sum + activeSeconds, 0)
    return { day, seconds }
  })
}
