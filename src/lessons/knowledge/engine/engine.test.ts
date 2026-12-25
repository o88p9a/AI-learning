import { describe, expect, it } from 'vitest'
import { build, outcome, search, type StepId } from './build'
import { QUESTIONS } from './corpus'
import { DAY, noticedAfter, rowsToWrite, type Way } from './changes'
import { averageStale, staleAt } from './upkeep'

const ALL: readonly StepId[] = ['clean', 'filter', 'current', 'context', 'words', 'access', 'gaps']

const results = (steps: readonly StepId[]) => {
  const entries = build(new Set(steps))
  return Object.fromEntries(QUESTIONS.map((q) => [q.id, outcome(q, search(entries, q.text))]))
}
const right = (steps: readonly StepId[]) =>
  Object.values(results(steps)).filter((result) => result === 'right').length

describe('the knowledge base behind the opening figure', () => {
  it('fails in a different way for each question before any work is done', () => {
    expect(results([])).toEqual({
      code: 'right',
      cancel: 'wrong',
      sso: 'unofficial',
      days: 'outdated',
      size: 'wrong',
      money: 'nothing',
      monthly: 'leaked',
      region: 'nothing',
    })
  })

  it('answers everything once all steps are done', () => {
    expect(right(ALL)).toBe(QUESTIONS.length)
  })

  it.each(ALL)('needs the step "%s"', (step) => {
    expect(right(ALL.filter((other) => other !== step))).toBeLessThan(QUESTIONS.length)
  })

  it.each(ALL)('never gets worse by adding "%s" first', (step) => {
    expect(right([step])).toBeGreaterThanOrEqual(right([]))
  })
})

describe('noticing changes', () => {
  const seen = (...ways: Way[]) =>
    Object.fromEntries(DAY.map((event) => [event.id, noticedAfter(event, new Set(ways)) !== null]))

  it('misses lost events, deletions and permissions, depending on the way of listening', () => {
    expect(seen()).toEqual({ edit: false, lost: false, access: false, delete: false })
    expect(seen('events')).toEqual({ edit: true, lost: false, access: true, delete: true })
    expect(seen('edited')).toEqual({ edit: true, lost: true, access: false, delete: false })
    expect(seen('full')).toEqual({ edit: true, lost: true, access: true, delete: true })
  })

  it('rewrites one row when a person changes group, if groups are stored', () => {
    const passages = { visibleToGroup: 80_000, inFolder: 6_000 }
    expect(rowsToWrite('person', 'people', passages)).toBe(80_000)
    expect(rowsToWrite('person', 'groups', passages)).toBe(1)
    expect(rowsToWrite('folder', 'groups', passages)).toBe(6_000)
  })
})

describe('ageing pages', () => {
  it('follows the decay formula and starts again after a review', () => {
    expect(staleAt(18, 18)).toBeCloseTo(1 - 1 / Math.E)
    expect(staleAt(6, 18, 6)).toBe(0)
    expect(staleAt(7, 18, 6)).toBeCloseTo(staleAt(1, 18))
  })

  it('averages to the same value as adding up small steps', () => {
    const steps = 10_000
    let sum = 0
    for (let i = 0; i < steps; i++) sum += staleAt(((i + 0.5) / steps) * 6, 18)
    expect(averageStale(18, 6)).toBeCloseTo(sum / steps, 5)
  })
})
