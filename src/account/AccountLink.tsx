import { useAccountState } from './AccountContext'
import './account.css'

/** The way to the account page from the header. Missing when the site has no accounts. */
export function AccountLink({ current }: { current: boolean }) {
  const state = useAccountState()
  if (!state) return null
  const here = current ? 'page' : undefined

  if (state.kind === 'member') {
    const { name } = state.learner
    return (
      <a className="icon-button" href="#/account" aria-current={here} aria-label={`Your account, ${name}`} title={name}>
        <span className="account-initial" aria-hidden="true">
          {[...name][0]?.toUpperCase()}
        </span>
      </a>
    )
  }
  return (
    <a className="account-link" href="#/account" aria-current={here}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx={10} cy={6.6} r={3.4} />
        <path d="M3.4 17.2c.6-3.6 3.2-5.4 6.6-5.4s6 1.8 6.6 5.4" />
      </svg>
      <span>{state.kind === 'signing-in' ? 'Signing in' : 'Sign in'}</span>
    </a>
  )
}
