import { useEffect, useRef, useState } from 'react'
import type { Account, AccountState } from './account'
import { useAccountState } from './AccountContext'
import { PROVIDERS, type Provider } from './api'
import { ProviderLogo } from './ProviderLogo'
import { rememberPage } from './redirect'

export default function AccountPage({ account }: { account: Account }) {
  const state = useAccountState()
  return (
    <div className="page plain-page account-page">
      {state?.kind === 'member' ? (
        <Member account={account} state={state} />
      ) : (
        <Guest account={account} state={state} />
      )}
    </div>
  )
}

const DIFFERENCES = [
  ['Lessons, quizzes and interview practice', 'All of it', 'All of it'],
  ['Where your scores are saved', 'In this browser', 'In your account, on all your devices'],
  ['Study sessions', 'Not recorded', 'When you studied, for how long, and what you opened'],
] as const

function Guest({ account, state }: { account: Account; state: AccountState | null }) {
  return (
    <>
      <h1>Save your scores to an account</h1>
      <p className="account-lead">
        An account is optional and free. The scores already in this browser move into it when you sign in.
      </p>
      <p role="status" className={state?.kind === 'guest' && state.notice ? 'account-notice' : undefined}>
        {state?.kind === 'guest' && state.notice}
        {state?.kind === 'signing-in' && 'Signing you in…'}
      </p>
      {state?.kind !== 'signing-in' && <SignInButtons account={account} />}

      <h2>With and without an account</h2>
      <div className="scroll">
        <table className="account-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">What differs</span>
              </th>
              <th scope="col">Without</th>
              <th scope="col">With</th>
            </tr>
          </thead>
          <tbody>
            {DIFFERENCES.map(([what, without, withOne]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{without}</td>
                <td>{withOne}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        You can delete the account and everything in it at any time.{' '}
        <a href="privacy.html">What is saved and where</a>
      </p>
    </>
  )
}

function SignInButtons({ account }: { account: Account }) {
  const [providers, setProviders] = useState<readonly Provider[] | 'loading' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [leaving, setLeaving] = useState<Provider>()

  useEffect(() => {
    let current = true
    account.providers().then(
      (list) => current && setProviders(list),
      () => current && setProviders('failed'),
    )
    return () => {
      current = false
    }
  }, [account, attempt])

  const signIn = async (provider: Provider) => {
    setLeaving(provider)
    rememberPage()
    try {
      await account.signIn(provider)
    } catch {
      setProviders('failed')
    }
    setLeaving(undefined)
  }

  if (providers === 'loading') return <p className="account-buttons">Loading the ways to sign in…</p>
  if (providers === 'failed' || providers.length === 0)
    return (
      <div className="account-notice" role="alert">
        <p>Signing in is not available right now. Everything else works, and your scores are saved in this browser.</p>
        <button
          type="button"
          className="button quiet"
          onClick={() => {
            setProviders('loading')
            setAttempt(attempt + 1)
          }}
        >
          Try again
        </button>
      </div>
    )
  return (
    <div className="account-buttons">
      {PROVIDERS.filter(({ id }) => providers.includes(id)).map(({ id, name }) => (
        <button
          key={id}
          type="button"
          className="account-provider"
          disabled={leaving !== undefined}
          onClick={() => void signIn(id)}
        >
          <ProviderLogo provider={id} />
          {leaving === id ? `Opening ${name}…` : `Continue with ${name}`}
        </button>
      ))}
    </div>
  )
}

const SYNC_TEXT = {
  saving: 'Saving your progress…',
  saved: 'All your progress is saved in your account.',
  waiting:
    'Your account cannot be reached right now. New progress is kept in this browser and sent as soon as it can be.',
} as const

function Member({ account, state }: { account: Account; state: Extract<AccountState, { kind: 'member' }> }) {
  const { learner, sync } = state
  const [leaving, setLeaving] = useState(false)
  return (
    <>
      <h1>Your account</h1>
      <p className="account-lead">
        Signed in as <strong>{learner.name}</strong>
        {learner.email && learner.email !== learner.name && ` (${learner.email})`}
      </p>
      <div className="account-sync">
        <p role="status">{SYNC_TEXT[sync]}</p>
        {sync === 'waiting' && (
          <button type="button" className="chip" onClick={() => account.retry()}>
            Try again
          </button>
        )}
      </div>
      <div className="row">
        <a className="button" href="#/progress">
          See your progress and study sessions
        </a>
        <button
          type="button"
          className="button quiet"
          disabled={leaving}
          onClick={() => {
            setLeaving(true)
            void account.signOut()
          }}
        >
          {leaving ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
      <DeleteAccount account={account} />
    </>
  )
}

function DeleteAccount({ account }: { account: Account }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<'idle' | 'deleting' | 'failed'>('idle')

  const remove = async () => {
    setStatus('deleting')
    try {
      await account.deleteAccount()
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section className="account-delete">
      <h2>Delete your account</h2>
      <p>
        This deletes your scores, study sessions and sign-in details. To keep your scores, export them from{' '}
        <a href="#/progress">your progress</a> first. <a href="privacy.html">What is saved and where</a>
      </p>
      <button type="button" className="button quiet" onClick={() => dialog.current?.showModal()}>
        Delete account…
      </button>
      <dialog ref={dialog} className="account-dialog" aria-labelledby="delete-title" closedby="any">
        <h2 id="delete-title">Delete your account?</h2>
        <p>Your scores and study sessions are deleted from your account and this browser. This cannot be undone.</p>
        <p role="alert">{status === 'failed' && 'The account could not be deleted. Check your connection and try again.'}</p>
        <div className="row">
          <button type="button" className="button account-danger" disabled={status === 'deleting'} onClick={() => void remove()}>
            {status === 'deleting' ? 'Deleting…' : 'Delete account'}
          </button>
          <button type="button" className="button quiet" onClick={() => dialog.current?.close()}>
            Keep it
          </button>
        </div>
      </dialog>
    </section>
  )
}
