import { describe, expect, it } from 'vitest'
import { extend, formatDuration, SessionLog, timePerDay } from './study'

const at = (time: string) => new Date(`2026-03-02T${time}:00`)

describe('extend', () => {
  it('adds activity to the running session and notes each page once', () => {
    let sessions = extend([], at('10:00'), 15, 'rag')
    sessions = extend(sessions, at('10:20'), 15, 'agents')
    sessions = extend(sessions, at('10:21'), 15, 'rag')
    expect(sessions).toMatchObject([{ activeSeconds: 45, pages: ['rag', 'agents'] }])
    expect(sessions[0]?.lastActiveAt).toBe(at('10:21').toISOString())
  })

  it('starts a new session after a long break', () => {
    const sessions = extend(extend([], at('10:00'), 15, 'rag'), at('10:31'), 15, undefined)
    expect(sessions).toMatchObject([{ pages: ['rag'] }, { pages: [], activeSeconds: 15 }])
  })
})

it('forgets sessions the account has, but not the last one or one that grew meanwhile', () => {
  const log = new SessionLog('sessions')
  const first = extend([], at('08:00'), 15, 'a')
  const two = extend(first, at('10:00'), 15, 'b')
  const three = extend(two, at('12:00'), 15, 'c')
  log.write(three.with(1, { ...three[1]!, lastActiveAt: at('10:05').toISOString() }))
  log.forget(three)
  expect(log.read().map(({ pages }) => pages[0])).toEqual(['b', 'c'])
})

it('sums the time per day, with empty days between', () => {
  const sessions = extend(extend(extend([], at('08:00'), 60, 'a'), at('10:00'), 30, 'b'), new Date(2026, 2, 4, 9), 15, 'c')
  expect(timePerDay(sessions, 4, new Date(2026, 2, 4, 12)).map(({ seconds }) => seconds)).toEqual([0, 90, 0, 15])
})

it.each([
  [0, '0 min'],
  [15, 'Under 1 min'],
  [1500, '25 min'],
  [3600, '1 h'],
  [4800, '1 h 20 min'],
])('writes %i seconds as %s', (seconds, text) => {
  expect(formatDuration(seconds)).toBe(text)
})
