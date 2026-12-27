import { useState, type FormEvent } from 'react'
import { AccountError } from './api'

export const UNREACHABLE = 'Your account cannot be reached right now. Check your connection and try again.'

/** The value of a field of a submitted form. */
export const field = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? '')

/** Runs the action when the form is submitted. If it fails, `problem` tells the learner why. */
export function useSubmit(action: (form: HTMLFormElement) => Promise<void>) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setProblem('')
    try {
      await action(event.currentTarget)
    } catch (error) {
      setProblem(error instanceof AccountError ? error.message : UNREACHABLE)
    }
    setBusy(false)
  }

  return {
    busy,
    problem,
    clearProblem: () => setProblem(''),
    onSubmit: (event: FormEvent<HTMLFormElement>) => void submit(event),
  }
}
