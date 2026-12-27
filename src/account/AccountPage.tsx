import { useEffect, useRef, useState } from 'react'
import type { Account, AccountState } from './account'
import { useAccountState } from './AccountContext'
import { PROVIDERS, type Provider, type SignInOptions } from './api'
import { field, UNREACHABLE, useSubmit } from './form'
import { PasswordField } from './PasswordField'
import { ForgotPassword, ResetPassword } from './PasswordReset'
import { ProviderLogo } from './ProviderLogo'
import { rememberPage } from './redirect'

interface AccountPageProps {
  account: Account
  /** `#/account/forgot`, or `#/account/reset/<token>` from the email about a forgotten password. */
  section: string | undefined
  token: string | undefined
}

export default function AccountPage({ account, section, token }: AccountPageProps) {
  const state = useAccountState()
  const learner = state?.kind === 'member' ? state.learner : undefined

  function resolve() {
    if (section === 'reset' && token) return <ResetPassword account={account} token={token} />
    if (section === 'forgot') return <ForgotPassword account={account} email={learner?.email} />
    if (state?.kind === 'member') return <Member account={account} state={state} />
    return <Guest account={account} state={state} />
  }
  return <div className="page plain-page account-page">{resolve()}</div>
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
      {state?.kind !== 'signing-in' && <SignIn account={account} />}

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

function SignIn({ account }: { account: Account }) {
  const [options, setOptions] = useState<SignInOptions | 'loading' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    account.options().then(
      (loaded) => current && setOptions(loaded),
      () => current && setOptions('failed'),
    )
    return () => {
      current = false
    }
  }, [account, attempt])

  if (options === 'loading') return <p className="account-sign-in">Loading…</p>
  if (options === 'failed' || (!options.password && options.providers.length === 0))
    return (
      <div className="account-notice" role="alert">
        <p>Signing in is not available right now. Everything else works, and your scores are saved in this browser.</p>
        <button
          type="button"
          className="button quiet"
          onClick={() => {
            setOptions('loading')
            setAttempt(attempt + 1)
          }}
        >
          Try again
        </button>
      </div>
    )
  return (
    <div className="account-sign-in">
      {options.password && <PasswordForm account={account} />}
      {options.providers.length > 0 && <ProviderButtons account={account} providers={options.providers} />}
    </div>
  )
}

function PasswordForm({ account }: { account: Account }) {
  const [creating, setCreating] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const { busy, problem, clearProblem, onSubmit } = useSubmit(async (form) => {
    const email = field(form, 'email').trim()
    const password = field(form, 'password')
    if (!creating) await account.signInWithPassword(email, password)
    else if (!(await account.signUp(email, password))) setSentTo(email)
  })

  if (sentTo)
    return (
      <p className="account-notice" role="status">
        We sent an email to {sentTo}. Open the link in it to finish creating your account.
      </p>
    )
  return (
    <form className="account-form" onSubmit={onSubmit}>
      <div className="choice" role="group" aria-label="Sign in or create an account">
        {[false, true].map((create) => (
          <button
            key={String(create)}
            type="button"
            aria-pressed={creating === create}
            onClick={() => {
              setCreating(create)
              clearProblem()
            }}
          >
            {create ? 'I am new here' : 'I have an account'}
          </button>
        ))}
      </div>
      <label>
        Email
        <input type="email" name="email" autoComplete="username" required maxLength={254} />
      </label>
      <PasswordField label="Password" name="password" isNew={creating} />
      <p role="alert" className="account-problem">
        {problem}
      </p>
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'}
      </button>
      {!creating && <a href="#/account/forgot">Forgot your password?</a>}
    </form>
  )
}

function ProviderButtons({ account, providers }: { account: Account; providers: readonly Provider[] }) {
  const [leaving, setLeaving] = useState<Provider>()
  const [failed, setFailed] = useState(false)

  const signIn = async (provider: Provider) => {
    setLeaving(provider)
    setFailed(false)
    rememberPage()
    try {
      await account.signIn(provider)
    } catch {
      setFailed(true)
    }
    setLeaving(undefined)
  }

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
      <p role="alert" className="account-problem">
        {failed && UNREACHABLE}
      </p>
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
  const { learner, sync, notice } = state
  const [leaving, setLeaving] = useState(false)
  return (
    <>
      <h1>Your account</h1>
      {notice && (
        <p role="status" className="account-notice">
          {notice}
        </p>
      )}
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
      {learner.hasPassword && <ChangePassword account={account} email={learner.email} />}
      <DeleteAccount account={account} />
    </>
  )
}

function ChangePassword({ account, email }: { account: Account; email: string | undefined }) {
  const [changed, setChanged] = useState(false)
  const { busy, problem, onSubmit } = useSubmit(async (form) => {
    setChanged(false)
    await account.changePassword(field(form, 'current-password'), field(form, 'new-password'))
    setChanged(true)
    form.reset()
  })

  return (
    <section className="account-section">
      <h2>Change your password</h2>
      <form className="account-form" onSubmit={onSubmit}>
        {/* Tells password managers which account this is. */}
        <input type="hidden" name="username" autoComplete="username" value={email ?? ''} />
        <PasswordField label="Current password" name="current-password" isNew={false} />
        <PasswordField label="New password" name="new-password" isNew />
        <p role="alert" className="account-problem">
          {problem}
        </p>
        <button type="submit" className="button quiet" disabled={busy}>
          {busy ? 'One moment…' : 'Change password'}
        </button>
        <a href="#/account/forgot">Forgot your current password?</a>
        <p role="status">{changed && 'Your password is changed.'}</p>
      </form>
    </section>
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
    <section className="account-section">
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
