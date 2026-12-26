import { lessonProgress, type Progress, type QuizAttempt } from '../lib/progress'
import { QUESTION_LIST, type Question } from './list'
import type { Answer, Level } from './types'

export const PAGE = 'interview'
export const LEVELS: readonly Level[] = ['Easy', 'Medium', 'Hard']

/** A level can follow in the address, so that “next” stays within it: `#/interview/kv-cache/hard`. */
export const parseLevel = (part: string | undefined): Level | undefined =>
  LEVELS.find((level) => level.toLowerCase() === part)

export const listHref = (level?: Level) => `#/${PAGE}${level ? `/${level.toLowerCase()}` : ''}`
export const questionHref = (id: string, level?: Level) =>
  `#/${PAGE}/${id}${level ? `/${level.toLowerCase()}` : ''}`

/** Scores are saved next to the lessons, so export and import cover them. */
export const progressId = (question: string) => `${PAGE}-${question}`

export const lastScore = (progress: Progress, question: string): QuizAttempt | undefined =>
  lessonProgress(progress, progressId(question)).attempts.at(-1)

export const practised = (progress: Progress, questions: readonly Question[] = QUESTION_LIST) =>
  questions.filter(({ id }) => lastScore(progress, id)).length

export function score(answer: Answer, covered: ReadonlySet<string>, at: Date): QuizAttempt {
  const points = Object.keys(answer.points)
  const missed = points.filter((point) => !covered.has(point))
  return { at: at.toISOString(), score: points.length - missed.length, total: points.length, missed }
}

/**
 * The next question to practise. New ones come first, starting after the current one and in the
 * same topic. Once all are practised, the one with the lowest score, and the oldest of those.
 */
export function nextQuestion(progress: Progress, level?: Level, current?: Question): Question | undefined {
  const at = current ? QUESTION_LIST.indexOf(current) : -1
  const others = [...QUESTION_LIST.slice(at + 1), ...QUESTION_LIST.slice(0, Math.max(at, 0))].filter(
    (question) => !level || question.level === level,
  )
  const fresh = others.filter(({ id }) => !lastScore(progress, id))
  if (fresh.length > 0) return fresh.find(({ topic }) => topic === current?.topic) ?? fresh[0]

  const share = ({ score, total }: QuizAttempt) => score / total
  return others
    .map((question) => ({ question, last: lastScore(progress, question.id)! }))
    .sort((a, b) => share(a.last) - share(b.last) || a.last.at.localeCompare(b.last.at))[0]?.question
}
