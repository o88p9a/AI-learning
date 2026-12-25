import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { InjectionFigure, ProtocolFigure, SearchFigure } from './figures'
import { cacheShare, monthsBefore, quartersToBreakEven, relativeBill, runSucceeds } from './model'
import { AREAS, TRENDS } from './sections'
import { TrendsPage } from './TrendsPage'

afterEach(cleanup)

describe('trend arithmetic', () => {
  it('matches the examples given in the text', () => {
    expect(runSucceeds(0.98, 10, 0)).toBeCloseTo(0.82, 2)
    expect(runSucceeds(0.98, 100, 0)).toBeCloseTo(0.13, 2)
    expect(monthsBefore('2026-12-25', 11.2)).toBe('Jan 2026')
  })

  it('finds the first quarter in which the bill is back to today’s', () => {
    for (const work of [1, 10, 100]) {
      const quarter = quartersToBreakEven(work)
      expect(relativeBill(work, quarter)).toBeLessThanOrEqual(1)
      if (quarter > 0) expect(relativeBill(work, quarter - 1)).toBeGreaterThan(1)
    }
  })

  it('caps the cache of windowed layers', () => {
    expect(cacheShare(['full', 'full'], 1000, 100)).toBe(1)
    expect(cacheShare(['window', 'full'], 1000, 100)).toBeCloseTo(0.55)
    expect(cacheShare(['window'], 50, 100)).toBe(1)
  })
})

describe('figures', () => {
  it('refuses a session on another server until the protocol is stateless', async () => {
    const user = userEvent.setup()
    render(<ProtocolFigure />)
    await user.click(screen.getByRole('button', { name: 'Send request 2' }))
    expect(screen.getByRole('status').textContent).toMatch(/Server B.*refused/)

    await user.click(screen.getByRole('button', { name: 'Now: stateless' }))
    await user.click(screen.getByRole('button', { name: 'Send request 2' }))
    expect(screen.getByRole('status').textContent).toMatch(/Server B.*answered/)
  })

  it('blocks the leak when any link is removed or a person approves', async () => {
    const user = userEvent.setup()
    render(<InjectionFigure />)
    expect(screen.getByText('Data can leak.')).toBeTruthy()
    for (const box of screen.getAllByRole('checkbox')) {
      await user.click(box)
      expect(screen.getByText('The leak is blocked.')).toBeTruthy()
      await user.click(box)
      expect(screen.getByText('Data can leak.')).toBeTruthy()
    }
  })

  it('counts how often grep wins for each way of returning results', async () => {
    const user = userEvent.setup()
    render(<SearchFigure />)
    expect(screen.getByText('10 of 10')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'In a file to open' }))
    expect(screen.getByText('5 of 10')).toBeTruthy()
  })
})

describe('TrendsPage', () => {
  it('links every trend from the index and gives each one sources', () => {
    render(<TrendsPage section={undefined} />)
    const index = within(screen.getByRole('navigation', { name: 'Trends' }))
    expect(index.getAllByRole('link')).toHaveLength(TRENDS.length)
    for (const trend of TRENDS) {
      expect(document.getElementById(trend.id)).toBeTruthy()
      expect(trend.sources.length).toBeGreaterThan(0)
      expect(AREAS).toContain(trend.area)
    }
  })
})
