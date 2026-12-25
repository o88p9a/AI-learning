import { describe, expect, it } from 'vitest'
import { build, outcome, search, type StepId } from './build'
import { QUESTIONS } from './corpus'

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
