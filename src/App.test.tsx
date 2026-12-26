import { act, cleanup, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { ProgressProvider } from './components/ProgressContext'
import { localStorageBackend, ProgressStore } from './lib/progress'
import { THEME_KEY } from './lib/theme'

const show = () =>
  render(
    <ProgressProvider store={new ProgressStore(localStorageBackend())}>
      <App />
    </ProgressProvider>,
  )

const open = (hash: string) =>
  act(() => {
    location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })

describe('the site', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    cleanup()
    location.hash = ''
    delete document.documentElement.dataset.theme
  })

  it('shows each kind of page at its address', async () => {
    show()
    await open('#/path')
    expect(await screen.findByRole('heading', { level: 1, name: 'All lessons' })).toBeTruthy()
    await open('#/progress')
    expect(await screen.findByRole('heading', { level: 1, name: 'Your progress' })).toBeTruthy()
    await open('#/no-such-page')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'There is no page at this address' }),
    ).toBeTruthy()
  })

  it('remembers the chosen theme', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: /dark/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')
  })
})
