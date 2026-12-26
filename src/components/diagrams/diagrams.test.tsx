import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DrillDownProvider } from '../drill/DrillDown'
import { readingTime } from './usePlayer'
import { SystemDiagram, turnsOf, type SysSpec, type SysStep } from './SystemDiagram'

const SPEC: SysSpec = {
  height: 200,
  nodes: [
    { id: 'a', label: 'App', x: 80, y: 40 },
    { id: 'b', label: 'Model', x: 80, y: 160 },
  ],
  edges: [{ id: 'ab', from: 'a', to: 'b' }],
}
const STEPS: readonly SysStep[] = [
  { title: 'Ask', text: 'Send the question.', on: ['a'], facts: { in: 'A question', risk: 'it is empty' } },
  { title: 'Think', text: 'Read it all.', on: ['ab'] },
  { title: 'Answer', text: 'Write the reply.', on: ['b'] },
]

const show = () =>
  render(
    <DrillDownProvider>
      <SystemDiagram title="A call" spec={SPEC} steps={STEPS} />
    </DrillDownProvider>,
  )
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const pass = (time: number) => act(() => vi.advanceTimersByTime(time))

describe('a diagram with steps', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('plays to the end and offers a replay', () => {
    show()
    fireEvent.click(button('Play'))
    pass(readingTime('Ask Send the question.'))
    expect(screen.getByRole('heading', { name: 'Think' })).toBeTruthy()
    pass(30_000)
    pass(30_000)
    expect(screen.getByRole('heading', { name: 'Answer' })).toBeTruthy()
    fireEvent.click(button('Replay'))
    expect(screen.getByRole('heading', { name: 'Ask' })).toBeTruthy()
  })

  it('stops playing when the reader picks a step', () => {
    show()
    fireEvent.click(button('Play'))
    fireEvent.click(button('Next'))
    pass(60_000)
    expect(screen.getByText('2 of 3')).toBeTruthy()
    expect(button('Play')).toBeTruthy()
  })

  it('shows what goes in and what goes wrong, only where it is known', () => {
    show()
    expect(screen.getByText('A question')).toBeTruthy()
    expect(screen.getByText('Goes wrong when')).toBeTruthy()
    expect(screen.queryByText('Costs')).toBeNull()
    fireEvent.click(button('Next'))
    expect(screen.queryByText('Goes in')).toBeNull()
  })

  it('sends one dot along each lit arrow', () => {
    const { container } = show()
    expect(container.querySelectorAll('.packet')).toHaveLength(0)
    fireEvent.click(button('Next'))
    expect(container.querySelectorAll('.packet')).toHaveLength(1)
  })
})

describe('turnsOf', () => {
  const edge = (from: string, to: string) => ({ from, to })

  it('moves data one arrow after the other', () => {
    expect(turnsOf([edge('a', 'b'), edge('b', 'c'), edge('c', 'a')])).toEqual([0, 1, 2])
  })

  it('uses arrows that split or meet at the same time', () => {
    expect(turnsOf([edge('a', 'b'), edge('a', 'c'), edge('b', 'd'), edge('c', 'd')])).toEqual([0, 0, 1, 1])
  })

  it('waits when the same arrow direction is used twice', () => {
    expect(turnsOf([edge('a', 'b'), edge('a', 'b')])).toEqual([0, 1])
  })
})
