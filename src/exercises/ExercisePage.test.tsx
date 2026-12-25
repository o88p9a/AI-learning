import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProgressProvider } from '../components/ProgressContext'
import { ProgressStore } from '../lib/progress'
import { EXERCISES } from './catalog'
import { reachedGoals } from './steps'
import { ExercisePage } from './ui/ExercisePage'

const exercise = EXERCISES[0]!

beforeEach(() => {
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn()
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })
})
afterEach(cleanup)

function open() {
  const store = new ProgressStore({ read: () => null, write: () => {} })
  render(
    <ProgressProvider store={store}>
      <ExercisePage exercise={exercise} step={undefined} />
    </ProgressProvider>,
  )
  return { user: userEvent.setup(), goals: () => reachedGoals(store.getSnapshot().progress, exercise) }
}

describe('ExercisePage', () => {
  it('updates an incident when the missing part is added, and keeps the board on reload', async () => {
    const { user } = open()
    const incident = screen.getByRole('heading', { name: 'The model provider goes down' }).closest('li')!
    await user.click(within(incident).getByRole('button', { name: 'Run it' }))
    expect(within(incident).getByText('It got through.')).toBeTruthy()

    await user.click(within(screen.getByRole('region', { name: 'Parts you can add' })).getByRole('button', { name: 'Fallback route' }))
    await user.click(screen.getByRole('button', { name: 'Add to the design' }))
    expect(within(incident).getByText('Handled.')).toBeTruthy()

    cleanup()
    open()
    const board = screen.getByRole('group', { name: 'Your design' })
    expect(within(board).getByRole('button', { name: 'Fallback route' })).toBeTruthy()
  })

  it('counts sizing only when it was worked out', async () => {
    const { user, goals } = open()
    const [peak, output] = screen.getAllByRole('textbox')
    const [checkPeak, checkOutput] = screen.getAllByRole('button', { name: 'Check' })
    await user.type(peak!, '40')
    await user.click(checkPeak!)
    expect(screen.getByText('Too high.')).toBeTruthy()
    await user.clear(peak!)
    await user.type(peak!, '3.9')
    await user.click(checkPeak!)
    expect(goals()).toEqual([])
    await user.type(output!, '$1,500')
    await user.click(checkOutput!)
    expect(goals()).toEqual(['size'])
  })

  it('does not count a board that was loaded from the reference', async () => {
    const { user, goals } = open()
    await user.click(screen.getByText('Show a design that works'))
    await user.click(screen.getByRole('button', { name: 'Load it onto the board' }))
    await user.click(screen.getByRole('button', { name: 'Run all of them' }))
    expect(screen.getByText('5 of 5 targets met')).toBeTruthy()
    expect(screen.getByText('Your design survives 6 of the 6 you ran.')).toBeTruthy()
    expect(goals()).toEqual([])
  })
})
