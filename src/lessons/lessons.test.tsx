import { cleanup, render, screen } from '@testing-library/react'
import { Suspense } from 'react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { DrillDownProvider } from '../components/drill/DrillDown'
import { ProgressProvider } from '../components/ProgressContext'
import { ProgressStore } from '../lib/progress'
import { PATH_LESSONS } from './path'
import { LESSON_FOLDERS, LESSONS } from './registry'

afterEach(cleanup)

beforeAll(() => {
  // jsdom has no layout, so these only need to exist.
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.assign(globalThis, { IntersectionObserver: Observer, ResizeObserver: Observer })
  Object.defineProperty(document, 'fonts', { value: { ready: Promise.resolve() } })
})

describe('learning path', () => {
  it('has unique ids and includes every lesson folder', () => {
    const ids = PATH_LESSONS.map((lesson) => lesson.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(LESSONS.map((lesson) => lesson.id).sort()).toEqual([...LESSON_FOLDERS].sort())
  })
})

describe.each(LESSONS)('$title', ({ sections, Component }) => {
  it('renders every listed section once, with a TL;DR, and a quiz', async () => {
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
  }, 15_000)
})
