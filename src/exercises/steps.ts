import { lessonProgress, type Progress } from '../lib/progress'
import type { Exercise, StepId } from './types'

export const PAGE = 'design'

export const STEPS: readonly { id: StepId; title: string }[] = [
  { id: 'brief', title: 'The brief' },
  { id: 'size', title: 'Size it' },
  { id: 'build', title: 'Build it' },
  { id: 'break', title: 'Break it' },
  { id: 'review', title: 'Defend it' },
  { id: 'compare', title: 'Compare' },
]

export const stepTitle = (id: StepId) => STEPS.find((step) => step.id === id)!.title

/** The steps that can be passed. The others are only read. */
export const GOALS = ['size', 'build', 'break', 'review'] as const
export type Goal = (typeof GOALS)[number]

export const stepHref = (exercise: string, step?: StepId) =>
  `#/${PAGE}/${exercise}${step ? `/${step}` : ''}`

/** Exercises are saved next to the lessons, so export and import cover them. */
export const progressId = (exercise: string) => `${PAGE}-${exercise}`

export function reachedGoals(progress: Progress, exercise: Exercise): Goal[] {
  const saved = lessonProgress(progress, progressId(exercise.id))
  return GOALS.filter((goal) =>
    goal === 'review' ? saved.attempts.length > 0 : saved.sections.includes(goal),
  )
}
