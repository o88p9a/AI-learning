import { cleanup, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProgressProvider } from '../components/ProgressContext'
import { ProgressStore } from '../lib/progress'
import { ANSWERS } from './answers'
import InterviewPages from './InterviewPages'
import { learnLink } from './learn'
import { findQuestion, QUESTION_LIST, TOPICS, type Question } from './list'
import { lastScore, LEVELS, nextQuestion, parseLevel, progressId, score } from './practice'

const newStore = () => new ProgressStore({ read: () => null, write: () => {} })

/** Saves a score with this share of the points covered. */
function practise(store: ProgressStore, question: Question, share: number, day = 1) {
  const answer = ANSWERS[question.id]
  const points = Object.keys(answer.points)
  const covered = new Set(points.slice(0, Math.round(points.length * share)))
  store.recordAttempt(progressId(question.id), score(answer, covered, new Date(Date.UTC(2026, 11, day))))
}

describe('the questions', () => {
  it('have unique ids that no level uses, and an answer each', () => {
    const ids = QUESTION_LIST.map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.filter(parseLevel)).toEqual([])
    expect(Object.keys(ANSWERS).toSorted()).toEqual(ids.toSorted())
  })

  it('go from easy to hard within each topic', () => {
    for (const { id } of TOPICS) {
      const levels = QUESTION_LIST.filter(({ topic }) => topic === id).map(({ level }) => LEVELS.indexOf(level))
      expect(levels.length, id).toBeGreaterThan(0)
      expect(levels, id).toEqual(levels.toSorted())
    }
  })

  it.each(QUESTION_LIST.map(({ id }) => id))('%s has a full answer and a page to learn it from', (id) => {
    const answer = ANSWERS[id]
    expect(Object.keys(answer.points).length).toBeGreaterThanOrEqual(3)
    expect(answer.answer.length).toBeGreaterThanOrEqual(3)
    expect(answer.followUps.length).toBeGreaterThanOrEqual(2)
    expect(answer.mistakes.length).toBeGreaterThanOrEqual(2)
    expect(learnLink(answer.learn).title).toBeTruthy()
  })

  it('can be spoken in the time the page suggests', () => {
    for (const question of QUESTION_LIST) {
      const { minutes } = TOPICS.find(({ id }) => id === question.topic)!
      const words = ANSWERS[question.id].answer.join(' ').split(/\s+/).length
      // People speak about 150 words a minute in an interview.
      expect(words, question.id).toBeLessThanOrEqual(minutes * 150)
    }
  })
})

describe('the next question', () => {
  const [first, second] = QUESTION_LIST as [Question, Question]

  it('is a new one, in the same topic if there is one', () => {
    const store = newStore()
    const next = (current?: Question) => nextQuestion(store.getSnapshot().progress, undefined, current)
    expect(next()).toBe(first)
    practise(store, first, 1)
    expect(next(first)).toBe(second)

    const agents = QUESTION_LIST.filter(({ topic }) => topic === 'agents')
    expect(next(agents.at(-1))).toBe(agents[0])
    for (const question of agents) practise(store, question, 1)
    expect(next(agents.at(-1))!.topic).toBe('quality')
  })

  it('stays within the chosen level', () => {
    const hard = QUESTION_LIST.filter(({ level }) => level === 'Hard')
    expect(nextQuestion(newStore().getSnapshot().progress, 'Hard', hard[0])).toBe(hard[1])
  })

  it('is the weakest and then the oldest one, once all are practised', () => {
    const store = newStore()
    for (const question of QUESTION_LIST) practise(store, question, 1)
    practise(store, QUESTION_LIST[7]!, 0.5, 3)
    practise(store, QUESTION_LIST[9]!, 0.5, 2)
    const { progress } = store.getSnapshot()
    expect(nextQuestion(progress)).toBe(QUESTION_LIST[9])
    expect(nextQuestion(progress, undefined, QUESTION_LIST[9])).toBe(QUESTION_LIST[7])
  })
})

describe('the question page', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  function open(section: string, step?: string) {
    const store = newStore()
    render(
      <ProgressProvider store={store}>
        <InterviewPages section={section} step={step} />
      </ProgressProvider>,
    )
    return { store, user: userEvent.setup() }
  }

  it('compares a typed answer, then saves the points that were covered', async () => {
    const question = findQuestion('tool-call')!
    const { store, user } = open('tool-call')
    expect(screen.queryByText('A strong answer')).toBeNull()
    await user.type(screen.getByRole('textbox'), 'The model asks and my code runs it')
    await user.click(screen.getByRole('button', { name: 'Compare with the model answer' }))

    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Which points did you make?' }))
    expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('The model asks and my code runs it')
    const points = screen.getAllByRole('checkbox')
    await user.click(points[0]!)
    await user.click(points[1]!)
    await user.click(points[1]!)
    await user.click(screen.getByRole('button', { name: 'Save my score' }))

    const [covered, ...missed] = Object.keys(ANSWERS['tool-call'].points)
    expect(covered).toBeTruthy()
    expect(lastScore(store.getSnapshot().progress, question.id)).toMatchObject({ score: 1, total: 4, missed })
    expect(screen.getByRole('link', { name: 'Next question' }).getAttribute('href')).toMatch(/^#\/interview\/[a-z-]+$/)
  })

  it('writes down a spoken answer after what was typed', async () => {
    let session: { onresult?: (event: unknown) => void; onend?: () => void } = {}
    class Recognition {
      constructor() {
        session = this as typeof session
      }
      start() {}
      stop() {
        session.onend?.()
      }
      abort() {}
    }
    vi.stubGlobal('webkitSpeechRecognition', Recognition)
    const { user } = open('tool-call')
    const box = screen.getByRole<HTMLTextAreaElement>('textbox')
    await user.type(box, 'First,')
    await user.click(screen.getByRole('button', { name: 'Continue aloud' }))
    expect(box.readOnly).toBe(true)
    session.onresult?.({ results: [[{ transcript: 'the model writes a request' }]] })
    await user.click(await screen.findByRole('button', { name: 'Stop' }))
    expect(box.value).toBe('First, the model writes a request')
    expect(box.readOnly).toBe(false)
  })

  it('lets people type where the browser has no speech recognition', () => {
    open('tool-call')
    expect(screen.queryByRole('button', { name: 'Answer aloud' })).toBeNull()
    expect(screen.getByText(/cannot turn speech into text/)).toBeTruthy()
  })

  it('lists the questions of one level, and stays in it', () => {
    open('hard')
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href')!)
    const questions = links.filter((href) => /^#\/interview\/.+\/.+/.test(href))
    expect(questions.length).toBeGreaterThan(5)
    expect(questions.every((href) => href.endsWith('/hard'))).toBe(true)
  })
})
