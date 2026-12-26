import { useRef } from 'react'
import { AccountLink } from '../../account/AccountLink'
import { useCurrentSection } from '../../lib/currentSection'
import { lessonProgress } from '../../lib/progress'
import { setTheme, useTheme } from '../../lib/theme'
import type { Lesson } from '../../lessons/registry'
import { PAGES } from '../../pages/pages'
import { useProgress } from '../ProgressContext'
import { CourseNav } from './CourseNav'
import { Search } from './Search'

const SUN =
  'M10 6.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6zM10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4'
const MOON = 'M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7z'

interface Props {
  /** The first part of the address. */
  page: string | undefined
  lesson: Lesson | undefined
}

export function SiteHeader({ page, lesson }: Props) {
  const theme = useTheme()
  const other = theme === 'dark' ? 'light' : 'dark'

  return (
    <header className="site-header">
      <div className="site-bar">
        <Menu lesson={lesson} />
        <a className="site-name" href="#/" aria-current={page ? undefined : 'page'}>
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M4 20C4 6 24 6 24 20M4 20c0-7 11-7 11 0" />
            <circle cx={4} cy={21} r={3} />
            <circle cx={15} cy={21} r={3} />
            <circle cx={24} cy={21} r={3} />
          </svg>
          AI Learning
        </a>
        <nav className="site-links" aria-label="Site">
          <a href="#/path" aria-current={lesson || page === 'path' ? 'true' : undefined}>
            Lessons
          </a>
          {PAGES.map(({ id, short }) => (
            <a key={id} href={`#/${id}`} aria-current={id === page ? 'true' : undefined}>
              {short}
            </a>
          ))}
        </nav>
        <Search />
        <AccountLink current={page === 'account'} />
        <button
          type="button"
          className="icon-button"
          aria-label={`Switch to ${other} colours`}
          title={`Switch to ${other} colours`}
          onClick={() => setTheme(other)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={theme === 'dark' ? SUN : MOON} />
          </svg>
        </button>
      </div>
      {lesson && <ReadStrip lesson={lesson} />}
    </header>
  )
}

/** The outline in a panel, for screens without room for it beside the page. */
function Menu({ lesson }: { lesson: Lesson | undefined }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()
  return (
    <>
      <button
        type="button"
        className="icon-button menu-button"
        aria-label="Course menu"
        onClick={() => dialog.current?.showModal()}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M2.5 5h15M2.5 10h15M2.5 15h15" />
        </svg>
      </button>
      <dialog ref={dialog} className="menu side-panel" aria-label="Course menu" closedby="any">
        <div className="menu-top">
          <a href="#/" onClick={close}>
            Home
          </a>
          <button type="button" className="chip" onClick={close}>
            Close
          </button>
        </div>
        <CourseNav current={lesson} onNavigate={close} />
      </dialog>
    </>
  )
}

/** One mark per section along the bottom of the header: read, on screen, or still ahead. */
function ReadStrip({ lesson }: { lesson: Lesson }) {
  const here = useCurrentSection()
  const read = lessonProgress(useProgress().progress, lesson.id).sections
  return (
    <div className="read-strip" aria-hidden="true">
      {lesson.sections.map(({ id }) => (
        <span key={id} className={id === here ? 'here' : read.includes(id) ? 'read' : undefined} />
      ))}
    </div>
  )
}
