import { EXERCISE_LIST } from '../exercises/summaries'
import { findLesson } from '../lessons/registry'

/** The link behind an answer's `learn`: a section of a lesson, or a design exercise. */
export function learnLink(learn: string): { href: string; title: string; place: string } {
  const [page, part] = learn.split('/')
  if (page === 'design') {
    const exercise = EXERCISE_LIST.find(({ id }) => id === part)
    if (exercise) return { href: `#/${learn}`, title: exercise.title, place: 'Design exercise' }
  }
  const lesson = findLesson(page)
  const section = lesson?.sections.find(({ id }) => id === part)
  if (!lesson || !section) throw new Error(`There is no lesson section or exercise at "${learn}"`)
  return { href: `#/${learn}`, title: section.title, place: lesson.title }
}
