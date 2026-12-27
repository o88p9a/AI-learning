import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyProgress, localStorageBackend, mergeProgress, ProgressStore, type Progress } from '../lib/progress'
import { Account } from './account'
import { AccountError, type AccountApi, type Learner } from './api'
import { rememberPage, takeRedirect } from './redirect'
import type { StudySession } from './study'

const DANA: Learner = { id: 'dana', name: 'Dana', email: 'dana@example.com', hasPassword: true }
const SAM: Learner = { id: 'sam', name: 'Sam', email: undefined, hasPassword: false }

/** The account service, in memory. */
class FakeService implements AccountApi {
  saved: Record<string, Progress> = {}
  sessions: Record<string, StudySession[]> = {}
  current: Learner | null = null
  /** Who signs in next. */
  next: Learner | Error = DANA
  offline = false
  signedOut = () => {}

  private reach() {
    if (this.offline) throw new Error('offline')
  }
  /** New accounts wait for a link in an email. */
  confirmsEmail = false

  async options() {
    return { password: true, providers: [] }
  }
  async signUp() {
    return this.confirmsEmail ? null : this.finishSignIn()
  }
  async signInWithPassword() {
    return this.finishSignIn()
  }
  async changePassword() {}
  async requestPasswordReset() {}
  async resetPassword() {
    return this.finishSignIn()
  }
  async signIn() {}
  async finishSignIn() {
    if (this.next instanceof Error) throw this.next
    this.current = this.next
    return this.next
  }
  async learner() {
    return this.current
  }
  onSignedOut(listener: () => void) {
    this.signedOut = listener
  }
  async signOut() {
    this.current = null
  }
  async deleteAccount() {
    this.reach()
    delete this.saved[this.current!.id]
  }
  async loadProgress(id: string) {
    this.reach()
    return this.saved[id] ?? emptyProgress()
  }
  async addProgress(id: string, progress: Progress) {
    this.reach()
    this.saved[id] = mergeProgress(this.saved[id] ?? emptyProgress(), progress)
  }
  async loadSessions(id: string) {
    this.reach()
    return this.sessions[id] ?? []
  }
  async saveSessions(id: string, sessions: readonly StudySession[]) {
    this.reach()
    const others = (this.sessions[id] ?? []).filter((old) => !sessions.some((session) => session.id === old.id))
    this.sessions[id] = [...others, ...sessions]
  }
}

let service: FakeService
let opened: number

/** A visit to the site: what main.tsx sets up. */
function visit() {
  const store = new ProgressStore(localStorageBackend())
  const account = new Account(store, async () => {
    opened += 1
    return service
  })
  const sections = (lesson = 'rag') => store.getSnapshot().progress.lessons[lesson]?.sections ?? []
  return { store, account, sections }
}

const settle = () => vi.advanceTimersByTimeAsync(2_000)

async function signedIn(learner = DANA) {
  const page = visit()
  service.next = learner
  page.account.start({ kind: 'code', code: 'abc' })
  await settle()
  return page
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  window.location.hash = ''
  service = new FakeService()
  opened = 0
})
afterEach(() => {
  vi.useRealTimers()
})

describe('without an account', () => {
  it('never contacts the service, saves in the browser and records no study time', async () => {
    const { store, account } = visit()
    account.start(null)
    store.visitSection('rag', 'why')
    window.dispatchEvent(new Event('pointerdown'))
    await vi.advanceTimersByTimeAsync(120_000)
    expect(opened).toBe(0)
    expect(Object.keys(localStorage)).toEqual(['ai-learning:progress'])
  })
})

describe('signing in', () => {
  it('moves the progress of this browser into the account', async () => {
    visit().store.visitSection('rag', 'why')
    service.saved.dana = { version: 1, lessons: { rag: { sections: ['intro'], attempts: [] } } }

    const { account, sections } = await signedIn()
    expect(account.getState()).toEqual({ kind: 'member', learner: DANA, sync: 'saved' })
    expect(sections()).toEqual(['intro', 'why'])
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['intro', 'why'])
    expect(localStorage.getItem('ai-learning:progress')).toBeNull()
  })

  it('works with a password too, for new and existing accounts', async () => {
    const { store, account } = visit()
    store.visitSection('rag', 'why')
    account.start(null)
    expect(await account.signUp('dana@example.com', 'long enough')).toBe(true)
    await settle()
    expect(account.getState()).toMatchObject({ kind: 'member', learner: DANA })
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['why'])

    await account.signOut()
    await account.signInWithPassword('dana@example.com', 'long enough')
    await settle()
    expect(store.getSnapshot().progress.lessons.rag?.sections).toEqual(['why'])
  })

  it('works with a new password after a forgotten one', async () => {
    const { store, account } = visit()
    store.visitSection('rag', 'why')
    account.start(null)
    await account.resetPassword('token', 'long enough')
    await settle()
    expect(account.getState()).toMatchObject({
      kind: 'member',
      learner: DANA,
      sync: 'saved',
      notice: expect.stringContaining('new password'),
    })
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['why'])
  })

  it('changes nothing when the link in the email is refused, whoever is signed in', async () => {
    const { store, account, sections } = await signedIn(SAM)
    store.visitSection('rag', 'why')
    service.next = new AccountError('This link is too old.')
    await expect(account.resetPassword('token', 'long enough')).rejects.toThrow('too old')
    expect(account.getState()).toMatchObject({ kind: 'member', learner: SAM })
    expect(sections()).toEqual(['why'])
  })

  it('leaves a new account signed out while its email is not confirmed', async () => {
    service.confirmsEmail = true
    const { account } = visit()
    account.start(null)
    expect(await account.signUp('dana@example.com', 'long enough')).toBe(false)
    expect(account.getState()).toEqual({ kind: 'guest' })
  })

  it('stays signed out and passes the reason on when the password is wrong', async () => {
    service.next = new AccountError('The password is not right.')
    const { account } = visit()
    account.start(null)
    await expect(account.signInWithPassword('dana@example.com', 'wrong')).rejects.toThrow('not right')
    expect(account.getState()).toEqual({ kind: 'guest' })
  })

  it('says so when it was cancelled or failed, and keeps the progress', async () => {
    visit().store.visitSection('rag', 'why')
    const cancelled = visit()
    cancelled.account.start({ kind: 'cancelled' })
    expect(cancelled.account.getState()).toMatchObject({ kind: 'guest', notice: expect.stringContaining('cancelled') })

    service.next = new Error('expired code')
    const failed = visit()
    failed.account.start({ kind: 'code', code: 'abc' })
    await settle()
    expect(failed.account.getState()).toMatchObject({ kind: 'guest', notice: expect.stringContaining('did not work') })
    expect(failed.sections()).toEqual(['why'])
  })
})

describe('with an account', () => {
  it('saves new progress shortly after it is made', async () => {
    const { store } = await signedIn()
    store.recordAttempt('rag', { at: '2026-01-01T10:00:00.000Z', score: 4, total: 6, missed: [] })
    await settle()
    expect(service.saved.dana?.lessons.rag?.attempts).toHaveLength(1)
  })

  it('shows its own progress at once on the next visit, also without a network', async () => {
    ;(await signedIn()).store.visitSection('rag', 'why')
    service.offline = true
    const { account, sections } = visit()
    account.start(null)
    expect(sections()).toEqual(['why'])
    await settle()
    expect(account.getState()).toMatchObject({ kind: 'member', sync: 'waiting' })

    service.offline = false
    await vi.advanceTimersByTimeAsync(61_000)
    expect(account.getState()).toMatchObject({ sync: 'saved' })
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['why'])
  })

  it('records study time while the learner is active, and stops when they leave', async () => {
    window.location.hash = '#/rag/why'
    const { account } = await signedIn()
    window.dispatchEvent(new Event('pointerdown'))
    await vi.advanceTimersByTimeAsync(20 * 60_000)
    expect(service.sessions.dana).toMatchObject([{ pages: ['rag'] }])
    const { activeSeconds } = (await account.sessions())[0]!
    // They count as reading for three minutes after the last sign of life.
    expect(activeSeconds).toBeGreaterThan(150)
    expect(activeSeconds).toBeLessThanOrEqual(180)
  })

  it('ends when the sign-in has run out, and picks up after signing in again', async () => {
    const { store, account, sections } = await signedIn()
    service.signedOut()
    expect(account.getState()).toMatchObject({ kind: 'guest', notice: expect.stringContaining('ended') })
    store.visitSection('rag', 'why')
    expect(sections()).toEqual(['why'])

    const again = await signedIn()
    expect(again.sections()).toEqual(['why'])
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['why'])
  })
})

describe('signing out', () => {
  it('leaves nothing for the next person at this computer', async () => {
    const { store, account, sections } = await signedIn()
    store.visitSection('rag', 'why')
    await account.signOut()
    expect(sections()).toEqual([])
    expect(Object.keys(localStorage)).toEqual([])

    expect((await signedIn(SAM)).sections()).toEqual([])
    expect(service.saved.sam).toBeUndefined()
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['why'])
  })

  it('keeps what could not be saved until the same learner is back', async () => {
    const { store, account } = await signedIn()
    service.offline = true
    store.visitSection('rag', 'why')
    await account.signOut()
    expect(account.getState()).toMatchObject({ notice: expect.stringContaining('kept in this browser') })

    service.offline = false
    expect((await signedIn(SAM)).sections()).toEqual([])
    expect((await signedIn(DANA)).sections()).toEqual(['why'])
    expect(service.saved.dana?.lessons.rag?.sections).toEqual(['why'])
  })
})

describe('deleting the account', () => {
  it('removes it from the service and the browser', async () => {
    const { store, account } = await signedIn()
    store.visitSection('rag', 'why')
    await settle()
    await account.deleteAccount()
    expect(service.saved.dana).toBeUndefined()
    expect(Object.keys(localStorage)).toEqual([])
    expect(account.getState()).toMatchObject({ kind: 'guest', notice: expect.stringContaining('deleted') })
  })

  it('stays signed in when it fails', async () => {
    const { account } = await signedIn()
    service.offline = true
    await expect(account.deleteAccount()).rejects.toThrow()
    expect(account.getState().kind).toBe('member')
  })
})

describe('takeRedirect', () => {
  it('reads the answer, returns to the page they came from and cleans the address', () => {
    window.location.hash = '#/rag'
    rememberPage()
    window.history.replaceState(null, '', '/?code=abc#')
    expect(takeRedirect()).toEqual({ kind: 'code', code: 'abc' })
    expect(window.location.search + window.location.hash).toBe('#/rag')
    expect(takeRedirect()).toBeNull()
  })

  it('tells a cancelled sign-in from a failed one', () => {
    window.history.replaceState(null, '', '/?error=access_denied')
    expect(takeRedirect()).toEqual({ kind: 'cancelled' })
    expect(window.location.hash).toBe('#/account')
    window.history.replaceState(null, '', '/?error=server_error')
    expect(takeRedirect()).toEqual({ kind: 'failed' })
  })
})
