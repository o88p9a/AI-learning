import { useState } from 'react'
import type { Account } from './account'
import { field, useSubmit } from './form'
import { PasswordField } from './PasswordField'

/** Sends the email. The learner chooses the new password on the page that its link opens. */
export function ForgotPassword({ account, email }: { account: Account; email: string | undefined }) {
  const [sentTo, setSentTo] = useState('')
  const { busy, problem, onSubmit } = useSubmit(async (form) => {
    const address = field(form, 'email').trim()
    await account.requestPasswordReset(address)
    setSentTo(address)
  })

  if (sentTo)
    return (
      <>
        <h1>Check your email</h1>
        <div className="account-notice" role="status">
          <p>
            If <strong>{sentTo}</strong> has an account, an email is on its way. Open the link in it within an hour to
            choose a new password. You can do that on any device.
          </p>
          <p>Nothing there after a few minutes? Look in your spam folder, and check the address for typing mistakes.</p>
          <button type="button" className="button quiet" onClick={() => setSentTo('')}>
            Use another address
          </button>
        </div>
      </>
    )
  return (
    <>
      <h1>Forgot your password?</h1>
      <p className="account-lead">Enter the email address of your account, and we send you a link to choose a new one.</p>
      <form className="account-form" onSubmit={onSubmit}>
        <label>
          Email
          <input type="email" name="email" autoComplete="username" required maxLength={254} defaultValue={email} />
        </label>
        <p role="alert" className="account-problem">
          {problem}
        </p>
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'One moment…' : 'Send the link'}
        </button>
        <a href="#/account">Back to your account</a>
      </form>
    </>
  )
}

export function ResetPassword({ account, token }: { account: Account; token: string }) {
  const { busy, problem, onSubmit } = useSubmit(async (form) => {
    await account.resetPassword(token, field(form, 'new-password'))
    // The link is used up, so it does not stay in the history.
    window.location.replace('#/account')
  })
  return (
    <>
      <h1>Choose a new password</h1>
      <p className="account-lead">You are signed in as soon as it is saved. Your scores stay as they are.</p>
      <form className="account-form" onSubmit={onSubmit}>
        <PasswordField label="New password" name="new-password" isNew />
        <p role="alert" className="account-problem">
          {problem}
        </p>
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'One moment…' : 'Save password'}
        </button>
        <a href="#/account/forgot">Send me a new link</a>
      </form>
    </>
  )
}
