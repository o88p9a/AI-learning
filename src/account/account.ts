import { localStorageBackend, PROGRESS_KEY, type ProgressStore } from '../lib/progress'
import type { AccountApi, Learner, Provider, SignInOptions } from './api'
import type { Redirect } from './redirect'
import { SessionLog, version, type StudySession } from './study'
import { AccountSync, type SyncStatus } from './sync'

export type AccountState =
  /** The notices say what has just happened, such as why someone ended up signed out. */
  | { kind: 'guest'; notice?: string }
  | { kind: 'signing-in' }
  | { kind: 'member'; learner: Learner; sync: SyncStatus; notice?: string }

/** Who is signed in here. Names the learner before the account service has loaded, or without a network. */
const LEARNER_KEY = 'ai-learning:learner'
const progressKey = (learnerId: string) => `${PROGRESS_KEY}:${learnerId}`
const sessionsKey = (learnerId: string) => `ai-learning:sessions:${learnerId}`

const ENDED = 'Your sign-in has ended. Sign in again to carry on saving to your account.'

/**
 * The learner's account, if they want one. Without a sign-in nothing here contacts the account
 * service, and progress stays in this browser as it always did. Each learner has their own copy in
 * the browser, so people who share a computer do not get each other's scores.
 */
export class Account {
  private state: AccountState = { kind: 'guest' }
  private readonly listeners = new Set<() => void>()
  private api: Promise<AccountApi> | undefined
  private sync: AccountSync | undefined

  constructor(
    private readonly progress: ProgressStore,
    private readonly open: () => Promise<AccountApi>,
  ) {}

  getState = (): AccountState => this.state

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /** Call once, before the first render, so that the learner's own progress is there from the start. */
  start(redirect: Redirect | null): void {
    window.addEventListener('storage', ({ key }) => {
      if (key === LEARNER_KEY || key === null) this.followOtherTab()
    })
    const learner = rememberedLearner()
    if (learner) this.enter(learner)
    if (redirect?.kind === 'code') void this.finishSignIn(redirect.code)
    if (redirect?.kind === 'cancelled') this.failSignIn('You cancelled signing in.')
    if (redirect?.kind === 'failed') this.failSignIn()
  }

  async options(): Promise<SignInOptions> {
    return (await this.connect()).options()
  }

  /** Resolves to false when the learner first has to open the link in an email. */
  async signUp(email: string, password: string): Promise<boolean> {
    const learner = await (await this.connect()).signUp(email, password)
    if (learner) this.enter(learner)
    return learner !== null
  }

  async signInWithPassword(email: string, password: string): Promise<void> {
    this.enter(await (await this.connect()).signInWithPassword(email, password))
  }

  async changePassword(current: string, next: string): Promise<void> {
    if (this.state.kind !== 'member' || !this.state.learner.email) return
    await (await this.connect()).changePassword(this.state.learner.email, current, next)
  }

  async requestPasswordReset(email: string): Promise<void> {
    await (await this.connect()).requestPasswordReset(email)
  }

  /** The token comes from the link in the email. Whoever has it is signed in with the new password. */
  async resetPassword(token: string, next: string): Promise<void> {
    this.enterAs(await (await this.connect()).resetPassword(token, next))
    if (this.state.kind === 'member')
      this.set({ ...this.state, notice: 'Your new password is saved, and you are signed in.' })
  }

  async signIn(provider: Provider): Promise<void> {
    await (await this.connect()).signIn(provider)
  }

  /** Tries again after a failed save. */
  retry(): void {
    void this.sync?.save()
  }

  async signOut(): Promise<void> {
    if (this.state.kind !== 'member') return
    const { learner } = this.state
    const saved = (await this.sync?.save()) ?? false
    if (saved) forgetCopy(learner.id)
    this.leave(
      saved
        ? 'You are signed out. Your progress is saved in your account.'
        : 'You are signed out. Some progress has not reached your account yet. It is kept in this browser and will be added when you sign in here again.',
    )
    await this.connect()
      .then((api) => api.signOut())
      .catch(() => {})
  }

  /** Rejects when the account could not be deleted. */
  async deleteAccount(): Promise<void> {
    if (this.state.kind !== 'member') return
    const { learner } = this.state
    const api = await this.connect()
    await api.deleteAccount()
    this.sync?.stop()
    forgetCopy(learner.id)
    this.leave('Your account and everything saved in it are deleted.')
    await api.signOut().catch(() => {})
  }

  /** Newest first, with what this browser has not sent yet. */
  async sessions(): Promise<StudySession[]> {
    if (this.state.kind !== 'member') return []
    const { id } = this.state.learner
    const saved = await (await this.connect()).loadSessions(id)
    const local = new SessionLog(sessionsKey(id)).read()
    const byId = new Map([...saved, ...local].map((session) => [session.id, session]))
    for (const session of saved) {
      const other = byId.get(session.id)
      if (other && version(other) < version(session)) byId.set(session.id, session)
    }
    return [...byId.values()].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  }

  private connect(): Promise<AccountApi> {
    this.api ??= this.open().then(
      (api) => {
        api.onSignedOut(() => {
          if (this.state.kind === 'member') this.leave(ENDED)
        })
        return api
      },
      (error: unknown) => {
        this.api = undefined
        throw error
      },
    )
    return this.api
  }

  private async finishSignIn(code: string): Promise<void> {
    if (this.state.kind === 'guest') this.set({ kind: 'signing-in' })
    try {
      this.enterAs(await (await this.connect()).finishSignIn(code))
    } catch {
      this.failSignIn()
    }
  }

  private failSignIn(notice = 'Signing in did not work. If you have just confirmed your email address, sign in with your password.'): void {
    // Someone who was signed in already still is.
    if (this.state.kind !== 'member') this.set({ kind: 'guest', notice })
  }

  /** Does nothing for the learner who is signed in already. */
  private enterAs(learner: Learner): void {
    if (this.state.kind !== 'member' || this.state.learner.id !== learner.id) this.enter(learner)
  }

  private enter(learner: Learner): void {
    // What was done here before signing in belongs to this learner now, and moves over.
    const guest = this.state.kind === 'member' ? undefined : this.progress.getSnapshot().progress
    this.sync?.stop()
    remember(learner)
    this.progress.switchTo(localStorageBackend(progressKey(learner.id)))
    if (guest) {
      this.progress.merge(guest)
      if (this.progress.getSnapshot().status === 'saved') remove(PROGRESS_KEY)
    }
    this.set({ kind: 'member', learner, sync: 'saving' })
    this.sync = new AccountSync({
      learnerId: learner.id,
      progress: this.progress,
      log: new SessionLog(sessionsKey(learner.id)),
      connect: () => this.connect(),
      onStatus: (sync) => {
        if (this.state.kind === 'member' && this.state.sync !== sync) this.set({ ...this.state, sync })
      },
      onEnded: () => this.leave(ENDED),
    })
  }

  private leave(notice?: string): void {
    this.sync?.stop()
    this.sync = undefined
    remove(LEARNER_KEY)
    this.progress.switchTo(localStorageBackend())
    this.set(notice ? { kind: 'guest', notice } : { kind: 'guest' })
  }

  /** Signing in or out in one tab does the same in the others. */
  private followOtherTab(): void {
    const learner = rememberedLearner()
    const current = this.state.kind === 'member' ? this.state.learner.id : undefined
    if (learner?.id === current) return
    if (learner) this.enter(learner)
    else this.leave()
  }

  private set(state: AccountState): void {
    this.state = state
    for (const listener of this.listeners) listener()
  }
}

function rememberedLearner(): Learner | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(LEARNER_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return null
    const { id, name, email, hasPassword } = saved as Record<string, unknown>
    if (typeof id !== 'string' || typeof name !== 'string') return null
    return {
      id,
      name,
      email: typeof email === 'string' ? email : undefined,
      hasPassword: hasPassword === true,
    }
  } catch {
    return null
  }
}

function remember(learner: Learner): void {
  try {
    localStorage.setItem(LEARNER_KEY, JSON.stringify(learner))
  } catch {
    // The sign-in lasts until the tab closes.
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing could be stored, so there is nothing to remove.
  }
}

function forgetCopy(learnerId: string): void {
  remove(progressKey(learnerId))
  remove(sessionsKey(learnerId))
}
