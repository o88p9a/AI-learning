import { lessonProgress } from '../lib/progress'
import type { Lesson } from '../lessons/registry'
import { useProgress } from './ProgressContext'

/** Links to a lesson's sections. Filled dots mark the ones already read. */
export function SectionList({ lesson }: { lesson: Lesson }) {
  const read = lessonProgress(useProgress().progress, lesson.id).sections
  return (
    <ol className="section-list">
      {lesson.sections.map((section) => {
        const done = read.includes(section.id)
        return (
          <li key={section.id} className={done ? 'done' : undefined}>
            <a href={`#/${lesson.id}/${section.id}`}>{section.title}</a>
            {done && <span className="visually-hidden"> (read)</span>}
          </li>
        )
      })}
    </ol>
  )
}
