import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useSectionSpy } from '../../lib/currentSection'
import { useHashRoute } from '../../lib/useHashRoute'
import { PATH } from '../../lessons/path'
import { findLesson, LESSONS, QUIZ_SECTION, type Lesson } from '../../lessons/registry'
import { useProgressStore } from '../ProgressContext'
import { Quiz, type QuizQuestion } from '../Quiz'
import { Tldr } from '../Tldr'

const LessonContext = createContext<Lesson | null>(null)

/** A quiz question that names the section to review after a wrong answer. */
export type LessonQuestion = Omit<QuizQuestion, 'review'> & { section: string }

interface LessonPageProps {
  /** The lesson's id in src/lessons/path.ts. */
  id: string
  /** Opens the page under the title. Best is one interactive figure. */
  hero: ReactNode
  /** The TL;DR and example for the lesson as a whole. */
  tldr: ReactNode
  example: ReactNode
  /** Shown between the hero and the TL;DR, for example a bar that stays on screen. */
  bar?: ReactNode
  questions: readonly LessonQuestion[]
  children: ReactNode
}

/** The frame every lesson shares: title, reading progress, links to sections, and the quiz. */
export function LessonPage({ id, hero, tldr, example, bar, questions, children }: LessonPageProps) {
  const store = useProgressStore()
  const lesson = findLesson(id)
  if (!lesson) throw new Error(`Lesson "${id}" is not registered`)
  const ids = useMemo(() => lesson.sections.map((section) => section.id), [lesson])
  const visit = useCallback((section: string) => store.visitSection(id, section), [store, id])
  useSectionSpy(ids, visit)
  useSectionScroll()
  const number = LESSONS.indexOf(lesson) + 1
  const stage = PATH.find(({ lessons }) => lessons.some((entry) => entry.id === id))

  return (
    <LessonContext value={lesson}>
      <article>
        <div className="hero">
          <div className="page">
            <p className="lesson-place">
              <a href={`#/path/${stage?.id}`}>{stage?.title}</a>, lesson {number} of {LESSONS.length}
            </p>
            <h1>{lesson.title}</h1>
            {hero}
          </div>
        </div>
        {bar}
        <div className="page">
          <div className="intro">
            <Tldr example={example}>{tldr}</Tldr>
          </div>
          {children}
          <section className="lesson-section" id={QUIZ_SECTION.id}>
            <h2>{QUIZ_SECTION.title}</h2>
            <div className="prose">
              <p>
                These questions ask you to apply the ideas. Your first answer counts, and your score
                is saved when you finish.
              </p>
            </div>
            <div className="figures">
              <Quiz
                questions={questions.map(({ section, ...question }) => ({
                  ...question,
                  review: { href: `#/${id}/${section}`, title: sectionTitle(lesson, section) },
                }))}
                onFinish={(result) =>
                  store.recordAttempt(id, { at: new Date().toISOString(), ...result })
                }
              />
            </div>
          </section>
          <LessonLinks id={id} />
        </div>
      </article>
    </LessonContext>
  )
}

/** The closest lessons before and after this one that can be opened. */
function LessonLinks({ id }: { id: string }) {
  const index = LESSONS.findIndex((lesson) => lesson.id === id)
  const previous = LESSONS[index - 1]
  const next = LESSONS[index + 1]
  return (
    <nav className="lesson-links" aria-label="Lessons before and after">
      {previous && (
        <a href={`#/${previous.id}`}>
          <span>Previous lesson</span>
          <strong>{previous.title}</strong>
        </a>
      )}
      {next ? (
        <a className="next" href={`#/${next.id}`}>
          <span>Next lesson</span>
          <strong>{next.title}</strong>
        </a>
      ) : (
        <a className="next" href="#/design">
          <span>You reached the last lesson</span>
          <strong>Put it to use in a design exercise</strong>
        </a>
      )}
    </nav>
  )
}

interface SectionProps {
  /** Must be listed in the lesson's meta.ts, which also holds the title. */
  id: string
  tldr: ReactNode
  example: ReactNode
  figures?: ReactNode
  /** The explanation, kept short. */
  children: ReactNode
}

/** One concept: TL;DR and example first, then a short explanation, then its figures at full width. */
export function Section({ id, tldr, example, figures, children }: SectionProps) {
  const lesson = useContext(LessonContext)
  if (!lesson) throw new Error('Section needs a LessonPage around it')
  return (
    <section className="lesson-section" id={id}>
      <h2>{sectionTitle(lesson, id)}</h2>
      <Tldr example={example}>{tldr}</Tldr>
      <div className="prose">{children}</div>
      {figures && <div className="figures">{figures}</div>}
    </section>
  )
}

function sectionTitle(lesson: Lesson, id: string): string {
  const section = lesson.sections.find((s) => s.id === id)
  if (!section) throw new Error(`Section "${id}" is missing from ${lesson.id}/meta.ts`)
  return section.title
}

function useSectionScroll() {
  const [, section] = useHashRoute()
  useEffect(() => {
    const scroll = () => section && document.getElementById(section)?.scrollIntoView()
    scroll()
    // Following a link to the section already in the address changes nothing, so
    // the browser stays put. Someone returning to it from the quiz expects to move.
    const repeat = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (link?.href === window.location.href) scroll()
    }
    window.addEventListener('click', repeat)
    return () => window.removeEventListener('click', repeat)
  }, [section])
}
