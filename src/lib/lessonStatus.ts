import type { Lesson } from '../lessons/registry'
import { bestAttempt, lessonProgress, type Progress, type QuizAttempt } from './progress'

export interface LessonStatus {
  /** Sections read, the quiz included. */
  read: number
  total: number
  done: boolean
  best: QuizAttempt | undefined
}

/** How far a reader is in a lesson. Sections that no longer exist do not count. */
export function lessonStatus(progress: Progress, lesson: Lesson): LessonStatus {
  const saved = lessonProgress(progress, lesson.id)
  const read = lesson.sections.filter((section) => saved.sections.includes(section.id)).length
  const total = lesson.sections.length
  return { read, total, done: read === total, best: bestAttempt(saved) }
}
