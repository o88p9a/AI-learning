import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, expect, it } from 'vitest'
import { FlowDiagram } from '../FlowDiagram'
import { DrillDownProvider } from './DrillDown'

afterEach(cleanup)

beforeAll(() => {
  // jsdom does not implement modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})

it('opens a diagram inside a diagram, and goes back one level at a time', async () => {
  const user = userEvent.setup()
  const inner = (
    <FlowDiagram
      title="Inner"
      steps={[{ id: 'b', label: 'Inner step', detail: 'inner', more: <p>deepest</p> }]}
    />
  )
  render(
    <DrillDownProvider>
      <FlowDiagram
        title="Outer"
        steps={[{ id: 'a', label: 'Outer step', detail: 'outer', more: inner }]}
      />
    </DrillDownProvider>,
  )

  await user.click(screen.getByRole('button', { name: /Outer step/ }))
  await user.click(screen.getByRole('button', { name: /Inner step/ }))
  expect(screen.getByText('deepest')).toBeTruthy()

  // What the browser's back button does.
  window.history.back()
  await waitFor(() => expect(screen.queryByText('deepest')).toBeNull())
  expect(screen.getByRole('dialog').getAttribute('aria-label')).toBe('Outer step')

  await user.click(screen.getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})
