import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Account, AccountState } from './account'
import { useAccountState } from './AccountContext'
import { AccountError, PASSWORD_LENGTH, PROVIDERS, type Provider, type SignInOptions } from './api'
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
      {options.password && <PasswordForm account={account} confirmsEmail={options.confirmsEmail} />}
      {options.providers.length > 0 && <ProviderButtons account={account} providers={options.providers} />}
    </div>
  )
}

const UNREACHABLE = 'Your account cannot be reached right now. Check your connection and try again.'
const explain = (error: unknown) => (error instanceof AccountError ? error.message : UNREACHABLE)

/** The value of a field of a submitted form. */
const field = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? '')

function PasswordForm({ account, confirmsEmail }: { account: Account; confirmsEmail: boolean }) {
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [sentTo, setSentTo] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const email = field(form, 'email').trim()
    const password = field(form, 'password')
    setBusy(true)
    setProblem('')
    try {
      if (!creating) await account.signInWithPassword(email, password)
      else if (!(await account.signUp(email, password))) setSentTo(email)
    } catch (error) {
      setProblem(explain(error))
    }
    setBusy(false)
  }

  if (sentTo)
    return (
      <p className="account-notice" role="status">
        We sent an email to {sentTo}. Open the link in it to finish creating your account.
      </p>
    )
  return (
    <form className="account-form" onSubmit={(event) => void submit(event)}>
      <div className="choice" role="group" aria-label="Sign in or create an account">
        {[false, true].map((create) => (
          <button
            key={String(create)}
            type="button"
            aria-pressed={creating === create}
            onClick={() => {
              setCreating(create)
              setProblem('')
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
      <PasswordField
        label="Password"
        name="password"
        isNew={creating}
        note={
          creating && !confirmsEmail
            ? 'Keep it somewhere safe, such as a password manager. A forgotten password cannot be reset by email yet.'
            : undefined
        }
      />
      <p role="alert" className="account-problem">
        {problem}
      </p>
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'}
      </button>
    </form>
  )
}

interface PasswordFieldProps {
  label: string
  name: string
  /** A password being chosen, rather than one that exists. */
  isNew: boolean
  note?: string | undefined
}

function PasswordField({ label, name, isNew, note }: PasswordFieldProps) {
  const [shown, setShown] = useState(false)
  const about = `${name}-about`
  return (
    <div className="account-field">
      <label htmlFor={name}>{label}</label>
      <div className="account-password">
        <input
          id={name}
          type={shown ? 'text' : 'password'}
          name={name}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          required
          minLength={isNew ? PASSWORD_LENGTH : undefined}
          // The most that Supabase can store.
          maxLength={72}
          aria-describedby={isNew ? about : undefined}
        />
        <button type="button" className="chip" aria-pressed={shown} onClick={() => setShown(!shown)}>
          Show<span className="visually-hidden"> {label.toLowerCase()}</span>
        </button>
      </div>
      {isNew && (
        <small id={about}>
          At least {PASSWORD_LENGTH} characters. {note}
        </small>
      )}
    </div>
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
      {learner.hasPassword && <ChangePassword account={account} email={learner.email} />}
      <DeleteAccount account={account} />
    </>
  )
}

function ChangePassword({ account, email }: { account: Account; email: string | undefined }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [changed, setChanged] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setProblem('')
    setChanged(false)
    try {
      await account.changePassword(field(form, 'current-password'), field(form, 'new-password'))
      setChanged(true)
      form.reset()
    } catch (error) {
      setProblem(explain(error))
    }
    setBusy(false)
  }

  return (
    <section className="account-section">
      <h2>Change your password</h2>
      <form className="account-form" onSubmit={(event) => void submit(event)}>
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
