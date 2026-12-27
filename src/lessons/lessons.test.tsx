import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Suspense } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { DrillDownProvider } from '../components/drill/DrillDown'
import { ProgressProvider } from '../components/ProgressContext'
import { ProgressStore } from '../lib/progress'
import { PATH_LESSONS } from './path'
import { LESSON_FOLDERS, LESSONS } from './registry'

afterEach(cleanup)

describe('learning path', () => {
  it('has unique ids and includes every lesson folder', () => {
    const ids = PATH_LESSONS.map((lesson) => lesson.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(LESSONS.map((lesson) => lesson.id).sort()).toEqual([...LESSON_FOLDERS].sort())
  })
})

describe.each(LESSONS)('$title', ({ sections, Component }) => {
  it('renders every listed section with a TL;DR, every diagram with an example, and a quiz', async () => {
    const ids = sections.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)

    const store = new ProgressStore({ read: () => null, write: () => {} })
    const { container } = render(
      <ProgressProvider store={store}>
        <DrillDownProvider>
          <Suspense>
            <Component />
          </Suspense>
        </DrillDownProvider>
      </ProgressProvider>,
    )
    await screen.findByRole('heading', { level: 1 }, { timeout: 10_000 })

    const rendered = [...container.querySelectorAll('.lesson-section')]
    expect(rendered.map((element) => element.id)).toEqual(ids)
    for (const element of rendered) {
      if (element.id !== 'quiz') expect(element.querySelector('.tldr'), element.id).not.toBeNull()
    }
    expect(container.querySelectorAll('.quiz .option').length).toBeGreaterThan(1)

    // Opening the example fails if it tells more or fewer steps than its diagram has.
    for (const figure of container.querySelectorAll('figure')) {
      const title = figure.querySelector('h2, h3')?.textContent ?? 'A figure without a title'
      const tab = within(figure).queryByRole('tab', { name: 'Real-world example' })
      expect(tab, `${title} has a real-world example`).not.toBeNull()
      fireEvent.click(tab!)
      expect(figure.querySelector('.case-intro'), title).not.toBeNull()
    }
  }, 15_000)
})
