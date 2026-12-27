import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import type { RealCase } from '../diagrams/realCase'
import { FlowDiagram } from '../FlowDiagram'
import { DrillDownProvider } from './DrillDown'

const example: RealCase = { who: 'A café', story: 'It opens at eight.', steps: [['Case', 'text']] }

afterEach(cleanup)

it('opens a diagram inside a diagram, and goes back one level at a time', async () => {
  const user = userEvent.setup()
  const inner = (
    <FlowDiagram
      title="Inner"
      example={example}
      steps={[{ id: 'b', label: 'Inner step', detail: 'inner', more: <p>deepest</p> }]}
    />
  )
  render(
    <DrillDownProvider>
      <FlowDiagram
        title="Outer"
        example={example}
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
