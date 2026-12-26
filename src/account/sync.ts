import { isEmpty, mergeProgress, missingFrom, type Progress, type ProgressStore } from '../lib/progress'
import type { AccountApi } from './api'
import { extend, SessionLog, version, watchActivity, type StudySession } from './study'

/** Waiting means that something is saved in this browser and will be sent again. */
export type SyncStatus = 'saving' | 'saved' | 'waiting'

const SAVE_AFTER_MS = 1_500
const SAVE_SESSION_AFTER_MS = 60_000
const RETRY_AFTER_MS = 60_000
/** Coming back to the tab after this long also fetches what other devices have added. */
const RELOAD_AFTER_MS = 5 * 60_000

interface Options {
  learnerId: string
  progress: ProgressStore
  log: SessionLog
  connect: () => Promise<AccountApi>
  onStatus: (status: SyncStatus) => void
  /** The sign-in has run out, so nothing can be saved any more. */
  onEnded: () => void
}

/**
 * Keeps the account of one learner and the copy in this browser the same. The browser's copy is
 * always written first. Progress only ever grows, so both sides are combined and neither wins.
 */
export class AccountSync {
  /** What the account is known to have. Null before the first load, and when it may be out of date. */
  private known: Progress | null = null
  private loadedAt = 0
  private sentSession = ''
  private queue: Promise<boolean> = Promise.resolve(true)
  private timer: ReturnType<typeof setTimeout> | undefined
  private due = Infinity
  private stopped = false
  private readonly cleanUp: (() => void)[]

  constructor(private readonly options: Options) {
    const { progress, log } = options
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (this.due < Infinity) void this.save()
      } else if (Date.now() - this.loadedAt > RELOAD_AFTER_MS) {
        this.known = null
        void this.save()
      }
    }
    const onOnline = () => void this.save()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('online', onOnline)
    this.cleanUp = [
      () => document.removeEventListener('visibilitychange', onVisibility),
      () => window.removeEventListener('online', onOnline),
      progress.subscribe(() => {
        const known = this.known
        if (known && !isEmpty(missingFrom(known, progress.getSnapshot().progress)))
          this.saveWithin(SAVE_AFTER_MS)
      }),
      watchActivity((now, seconds) => {
        log.write(extend(log.read(), now, seconds, currentPage()))
        this.saveWithin(SAVE_SESSION_AFTER_MS)
      }),
    ]
    void this.save()
  }

  /** Saves now. Resolves to whether the account has everything. */
  save(): Promise<boolean> {
    clearTimeout(this.timer)
    this.due = Infinity
    // One at a time, so that two saves never work from the same idea of what is missing.
    this.queue = this.queue.then(() => this.exchange())
    return this.queue
  }

  stop(): void {
    this.stopped = true
    clearTimeout(this.timer)
    for (const undo of this.cleanUp) undo()
  }

  private saveWithin(ms: number): void {
    if (this.stopped || Date.now() + ms >= this.due) return
    clearTimeout(this.timer)
    this.due = Date.now() + ms
    this.timer = setTimeout(() => void this.save(), ms)
  }

  private async exchange(): Promise<boolean> {
    if (this.stopped) return false
    const { learnerId, progress, connect, onStatus, onEnded } = this.options
    onStatus('saving')
    try {
      const api = await connect()
      let known = this.known
      if (!known) {
        const learner = await api.learner()
        if (this.stopped) return false
        if (learner?.id !== learnerId) {
          onEnded()
          return false
        }
        known = await api.loadProgress(learnerId)
        if (this.stopped) return false
        this.known = known
        this.loadedAt = Date.now()
        progress.merge(known)
      }
      const unsaved = missingFrom(known, progress.getSnapshot().progress)
      if (!isEmpty(unsaved)) {
        await api.addProgress(learnerId, unsaved)
        this.known = mergeProgress(known, unsaved)
      }
      await this.sendSessions(api)
      if (this.stopped) return false
      onStatus('saved')
      return true
    } catch {
      if (this.stopped) return false
      onStatus('waiting')
      this.saveWithin(RETRY_AFTER_MS)
      return false
    }
  }

  private async sendSessions(api: AccountApi): Promise<void> {
    const { learnerId, log } = this.options
    const unsent: StudySession[] = log.read().filter((session) => version(session) !== this.sentSession)
    const last = unsent.at(-1)
    if (!last) return
    await api.saveSessions(learnerId, unsent)
    this.sentSession = version(last)
    log.forget(unsent)
  }
}

/** The lesson or page on screen: `attention` for `#/attention/mask`. */
const currentPage = (): string | undefined => window.location.hash.split('/')[1] || undefined
