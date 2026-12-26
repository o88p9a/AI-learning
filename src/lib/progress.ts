/**
 * Learning progress: a small versioned document, stored through a swappable
 * backend. docs/persistence.md explains why the default is localStorage.
 */
export interface QuizAttempt {
  /** ISO timestamp. Also identifies the attempt when two copies are merged. */
  at: string
  score: number
  total: number
  /** Ids of the questions answered wrongly. */
  missed: string[]
}

export interface LessonProgress {
  sections: string[]
  attempts: QuizAttempt[]
}

export interface Progress {
  version: 1
  lessons: Record<string, LessonProgress>
}

/** Where the serialized document lives. A remote backend can implement this over a local copy. */
export interface ProgressBackend {
  read(): string | null
  write(serialized: string): void
  /** Calls back when another tab changes the stored document. */
  watch?(onChange: () => void): () => void
}

export type SaveStatus = 'saved' | 'unavailable'

export interface ProgressSnapshot {
  progress: Progress
  status: SaveStatus
}

const NO_PROGRESS: LessonProgress = { sections: [], attempts: [] }

export const emptyProgress = (): Progress => ({ version: 1, lessons: {} })

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

function isAttempt(value: unknown): value is QuizAttempt {
  return (
    isRecord(value) &&
    typeof value.at === 'string' &&
    !Number.isNaN(Date.parse(value.at)) &&
    Number.isInteger(value.score) &&
    Number.isInteger(value.total) &&
    (value.total as number) > 0 &&
    (value.score as number) >= 0 &&
    (value.score as number) <= (value.total as number) &&
    isStringArray(value.missed)
  )
}

/** Parses untrusted JSON (storage or an imported file). Throws with a readable reason. */
export function parseProgress(serialized: string): Progress {
  let data: unknown
  try {
    data = JSON.parse(serialized)
  } catch {
    throw new Error('This file is not valid JSON.')
  }
  if (!isRecord(data) || !isRecord(data.lessons)) {
    throw new Error('This file is not an AI Learning progress export.')
  }
  if (data.version !== 1) {
    throw new Error('This progress was saved by a different version of the app.')
  }
  const lessons: Record<string, LessonProgress> = {}
  for (const [id, lesson] of Object.entries(data.lessons)) {
    if (
      !isRecord(lesson) ||
      !isStringArray(lesson.sections) ||
      !Array.isArray(lesson.attempts) ||
      !lesson.attempts.every(isAttempt)
    ) {
      throw new Error(`The progress for lesson "${id}" is damaged.`)
    }
    lessons[id] = {
      sections: lesson.sections,
      // One spelling per moment, because the time also identifies the attempt.
      attempts: lesson.attempts.map((attempt) => ({ ...attempt, at: new Date(attempt.at).toISOString() })),
    }
  }
  return { version: 1, lessons }
}

/** Union of two copies. Commutative and idempotent, so import order never matters. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const lessons: Record<string, LessonProgress> = {}
  for (const id of new Set([...Object.keys(a.lessons), ...Object.keys(b.lessons)])) {
    const left = a.lessons[id] ?? NO_PROGRESS
    const right = b.lessons[id] ?? NO_PROGRESS
    const attempts = new Map([...left.attempts, ...right.attempts].map((x) => [x.at, x]))
    lessons[id] = {
      sections: [...new Set([...left.sections, ...right.sections])].sort(),
      attempts: [...attempts.values()].sort((x, y) => x.at.localeCompare(y.at)),
    }
  }
  return { version: 1, lessons }
}

/** The part of `progress` that `other` does not have yet. Lessons with nothing new are left out. */
export function missingFrom(other: Progress, progress: Progress): Progress {
  const lessons: Record<string, LessonProgress> = {}
  for (const [id, lesson] of Object.entries(progress.lessons)) {
    const there = lessonProgress(other, id)
    const times = new Set(there.attempts.map(({ at }) => at))
    const sections = lesson.sections.filter((section) => !there.sections.includes(section))
    const attempts = lesson.attempts.filter(({ at }) => !times.has(at))
    if (sections.length + attempts.length > 0) lessons[id] = { sections, attempts }
  }
  return { version: 1, lessons }
}

export const isEmpty = (progress: Progress): boolean => Object.keys(progress.lessons).length === 0

export function bestAttempt(lesson: LessonProgress): QuizAttempt | undefined {
  return lesson.attempts.reduce<QuizAttempt | undefined>(
    (best, x) => (!best || x.score / x.total > best.score / best.total ? x : best),
    undefined,
  )
}

export function lessonProgress(progress: Progress, id: string): LessonProgress {
  return progress.lessons[id] ?? NO_PROGRESS
}

export class ProgressStore {
  private snapshot: ProgressSnapshot
  private readonly listeners = new Set<() => void>()
  private unwatch: (() => void) | undefined

  constructor(private backend: ProgressBackend) {
    this.snapshot = this.load()
    this.watch()
  }

  /** Shows and saves the document of another backend, as when a learner signs in or out. */
  switchTo(backend: ProgressBackend): void {
    this.unwatch?.()
    this.backend = backend
    this.snapshot = this.load()
    this.watch()
    this.notify()
  }

  getSnapshot = (): ProgressSnapshot => this.snapshot

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  visitSection(lessonId: string, sectionId: string): void {
    const lesson = lessonProgress(this.snapshot.progress, lessonId)
    if (lesson.sections.includes(sectionId)) return
    this.add({ [lessonId]: { sections: [sectionId], attempts: [] } })
  }

  recordAttempt(lessonId: string, attempt: QuizAttempt): void {
    this.add({ [lessonId]: { sections: [], attempts: [attempt] } })
  }

  import(serialized: string): void {
    this.merge(parseProgress(serialized))
  }

  export(): string {
    return JSON.stringify(this.snapshot.progress, null, 2)
  }

  reset(): void {
    this.save(emptyProgress())
  }

  merge(progress: Progress): void {
    if (isEmpty(missingFrom(this.snapshot.progress, progress))) return
    this.save(mergeProgress(this.snapshot.progress, progress))
  }

  private add(lessons: Progress['lessons']): void {
    this.merge({ version: 1, lessons })
  }

  private watch(): void {
    this.unwatch = this.backend.watch?.(() => {
      this.snapshot = this.load()
      this.notify()
    })
  }

  private load(): ProgressSnapshot {
    let serialized: string | null
    try {
      serialized = this.backend.read()
    } catch {
      return { progress: emptyProgress(), status: 'unavailable' }
    }
    if (serialized === null) return { progress: emptyProgress(), status: 'saved' }
    try {
      return { progress: parseProgress(serialized), status: 'saved' }
    } catch {
      // Unreadable data is left in place until the learner makes new progress.
      return { progress: emptyProgress(), status: 'saved' }
    }
  }

  private save(progress: Progress): void {
    let status: SaveStatus = 'saved'
    try {
      this.backend.write(JSON.stringify(progress))
    } catch {
      status = 'unavailable'
    }
    this.snapshot = { progress, status }
    this.notify()
  }

  private notify(): void {
    for (const listener of this.listeners) listener()
  }
}

/** Every project site under <user>.github.io shares one origin, so the key is namespaced. */
export const PROGRESS_KEY = 'ai-learning:progress'

export function localStorageBackend(key = PROGRESS_KEY): ProgressBackend {
  return {
    read: () => localStorage.getItem(key),
    write: (serialized) => localStorage.setItem(key, serialized),
    watch: (onChange) => {
      const listener = (event: StorageEvent) => {
        if (event.key === key || event.key === null) onChange()
      }
      window.addEventListener('storage', listener)
      return () => window.removeEventListener('storage', listener)
    },
  }
}
