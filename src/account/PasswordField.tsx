import { useState } from 'react'
import { PASSWORD_LENGTH } from './api'

interface PasswordFieldProps {
  label: string
  name: string
  /** A password being chosen, rather than one that exists. */
  isNew: boolean
}

export function PasswordField({ label, name, isNew }: PasswordFieldProps) {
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
      {isNew && <small id={about}>At least {PASSWORD_LENGTH} characters.</small>}
    </div>
  )
}
