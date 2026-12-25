import { useRef } from 'react'
import { lessonProgress } from '../lib/progress'
import { PATH } from '../lessons/path'
import { findLesson, type Lesson } from '../lessons/registry'
import { PAGES } from '../pages/pages'
import { useProgress } from './ProgressContext'

/** The whole course in a side panel, with the open lesson's sections unfolded. */
export function CourseMenu({ current }: { current: Lesson | undefined }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { progress } = useProgress()
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" className="menu-button" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M2 5h16M2 10h16M2 15h16" />
        </svg>
        All lessons
      </button>
      <dialog ref={dialog} className="menu" aria-label="All lessons" closedby="any">
        <nav className="menu-panel">
          <div className="menu-top">
            <a href="#/" onClick={close}>
              Home
            </a>
            <button type="button" className="chip" onClick={close}>
              Close
            </button>
          </div>
          {PATH.map((stage) => (
            <section key={stage.id}>
              <h2>{stage.title}</h2>
              <ul>
                {stage.lessons.map(({ id, title }) => {
                  const lesson = findLesson(id)
                  if (!lesson) {
                    return (
                      <li key={id} className="planned">
                        {title} <span>(planned)</span>
                      </li>
                    )
                  }
                  const open = lesson.id === current?.id
                  const read = lessonProgress(progress, id).sections
                  return (
                    <li key={id}>
                      <a href={`#/${id}`} aria-current={open ? 'page' : undefined} onClick={close}>
                        {title}
                      </a>
                      {open && (
                        <ul className="menu-sections">
                          {lesson.sections.map((section) => (
                            <li
                              key={section.id}
                              className={read.includes(section.id) ? 'done' : ''}
                            >
                              <a href={`#/${id}/${section.id}`} onClick={close}>
                                {section.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          <section>
            <h2>Beyond the lessons</h2>
            <ul>
              {PAGES.map((page) => (
                <li key={page.id}>
                  <a href={`#/${page.id}`} onClick={close}>
                    {page.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </nav>
      </dialog>
    </>
  )
}
