import type { Progress } from '../lib/progress'
import type { StudySession } from './study'

/** Other accounts to sign in with, in the order the buttons appear. Only those switched on in Supabase are shown. */
export const PROVIDERS = [
  { id: 'google', name: 'Google' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'github', name: 'GitHub' },
] as const

export type Provider = (typeof PROVIDERS)[number]['id']

/** The person who is signed in. */
export interface Learner {
  id: string
  name: string
  email: string | undefined
  /** Signs in with an email address and a password, not only through another account. */
  hasPassword: boolean
}

/** Which ways to sign in are switched on. */
export interface SignInOptions {
  password: boolean
  providers: Provider[]
}

export const PASSWORD_LENGTH = 8

/** A refusal that the learner can do something about. The message is written for them. */
export class AccountError extends Error {}

/**
 * What the site needs from the service behind accounts. Every call can fail, as when the learner
 * is offline or the service is paused. The learner's id goes along so that the service refuses
 * rows meant for someone else, which can happen if another tab has just changed accounts.
 */
export interface AccountApi {
  options(): Promise<SignInOptions>
  /** Returns null when the learner first has to open the link in an email. */
  signUp(email: string, password: string): Promise<Learner | null>
  signInWithPassword(email: string, password: string): Promise<Learner>
  changePassword(email: string, current: string, next: string): Promise<void>
  /** Emails a link to choose a new password. Does not tell whether the address has an account. */
  requestPasswordReset(email: string): Promise<void>
  /** Signs in with the token from that link and sets the password. */
  resetPassword(token: string, next: string): Promise<Learner>
  /** Leaves the site for the provider's own page. */
  signIn(provider: Provider): Promise<void>
  /** Completes a sign-in after a provider, or the link in an email, has sent the learner back. */
  finishSignIn(code: string): Promise<Learner>
  /** Who is signed in, or null when the sign-in has run out. */
  learner(): Promise<Learner | null>
  onSignedOut(listener: () => void): void
  /** Signs out of this browser only. */
  signOut(): Promise<void>
  deleteAccount(): Promise<void>

  loadProgress(learnerId: string): Promise<Progress>
  addProgress(learnerId: string, progress: Progress): Promise<void>
  /** Newest first. */
  loadSessions(learnerId: string): Promise<StudySession[]>
  saveSessions(learnerId: string, sessions: readonly StudySession[]): Promise<void>
}
