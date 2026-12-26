import { useEffect, useRef } from 'react'
import { useCurrentSection } from '../../lib/currentSection'
import { lessonStatus } from '../../lib/lessonStatus'
import { lessonProgress } from '../../lib/progress'
import { PATH, type Stage } from '../../lessons/path'
import { findLesson, type Lesson } from '../../lessons/registry'
import { PAGES } from '../../pages/pages'
import { useProgress } from '../ProgressContext'
import { ProgressRing } from './ProgressRing'

/**
 * The whole course as an outline. Stages fold, and the open lesson shows its sections with the
 * one on screen marked. Stands beside lessons where there is room and in the menu elsewhere.
 */
export function CourseNav({
  current,
  onNavigate,
}: {
  current?: Lesson | undefined
  onNavigate?: () => void
}) {
  const nav = useRef<HTMLElement>(null)

  // Moves only the outline, never the page: scrollIntoView would do both.
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>('a[aria-current="page"]')
    const box = nav.current?.closest<HTMLElement>('.side-panel')
    if (!link || !box) return
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (top < 0 || top > box.clientHeight * 0.6) box.scrollTop += top - box.clientHeight * 0.25
  }, [current])

  return (
    <nav ref={nav} className="course-nav" aria-label="Course">
      {PATH.map((stage) => (
        <StageOutline key={stage.id} stage={stage} current={current} onNavigate={onNavigate} />
      ))}
      <div className="course-pages">
        {PAGES.map((page) => (
          <a key={page.id} href={`#/${page.id}`} onClick={onNavigate}>
            {page.title}
          </a>
        ))}
      </div>
    </nav>
  )
}

function StageOutline({
  stage,
  current,
  onNavigate,
}: {
  stage: Stage
  current: Lesson | undefined
  onNavigate: (() => void) | undefined
}) {
  const { progress } = useProgress()
  const isCurrent = stage.lessons.some(({ id }) => id === current?.id)
  const lessons = stage.lessons.flatMap(({ id }) => findLesson(id) ?? [])
  const done = lessons.filter((lesson) => lessonStatus(progress, lesson).done).length

  return (
    // The key folds and unfolds stages when another lesson opens, and leaves them to the reader
    // in between.
    <details key={String(isCurrent)} open={isCurrent || !current}>
      <summary>
        <span>{stage.title}</span>
        <span className="course-count">
          {done}/{lessons.length}
          <span className="visually-hidden"> lessons finished</span>
        </span>
      </summary>
      <ul>
        {lessons.map((lesson) => {
          const { read, total } = lessonStatus(progress, lesson)
          const open = lesson.id === current?.id
          return (
            <li key={lesson.id}>
              <a
                className="course-lesson"
                href={`#/${lesson.id}`}
                aria-current={open ? 'page' : undefined}
                onClick={onNavigate}
              >
                <ProgressRing share={read / total} />
                {lesson.title}
              </a>
              {open && <Sections lesson={lesson} onNavigate={onNavigate} />}
            </li>
          )
        })}
      </ul>
    </details>
  )
}

function Sections({
  lesson,
  onNavigate,
}: {
  lesson: Lesson
  onNavigate: (() => void) | undefined
}) {
  const here = useCurrentSection()
  const read = lessonProgress(useProgress().progress, lesson.id).sections
  return (
    <ol className="course-sections">
      {lesson.sections.map((section) => (
        <li key={section.id} className={read.includes(section.id) ? 'done' : undefined}>
          <a
            href={`#/${lesson.id}/${section.id}`}
            aria-current={section.id === here ? 'location' : undefined}
            onClick={onNavigate}
          >
            {section.title}
            {read.includes(section.id) && <span className="visually-hidden"> (read)</span>}
          </a>
        </li>
      ))}
    </ol>
  )
}
