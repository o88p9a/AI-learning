import type { Progress } from '../lib/progress'
import type { StudySession } from './study'

/** In the order the buttons appear. Only those switched on in Supabase are shown. */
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
}

/**
 * What the site needs from the service behind accounts. Every call can fail, as when the learner
 * is offline or the service is paused. The learner's id goes along so that the service refuses
 * rows meant for someone else, which can happen if another tab has just changed accounts.
 */
export interface AccountApi {
  /** The ways to sign in that are switched on. */
  providers(): Promise<Provider[]>
  /** Leaves the site for the provider's own page. */
  signIn(provider: Provider): Promise<void>
  /** Completes a sign-in after the provider has sent the learner back. */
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
