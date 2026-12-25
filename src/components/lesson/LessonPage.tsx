import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useHashRoute } from '../../lib/useHashRoute'
import { findLesson, QUIZ_SECTION, type Lesson } from '../../lessons/registry'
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
  useReadingProgress(lesson)
  useSectionScroll()

  return (
    <LessonContext value={lesson}>
      <article>
        <div className="hero">
          <div className="page">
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
            <div className="prose">
              <h2>{QUIZ_SECTION.title}</h2>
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
        </div>
      </article>
    </LessonContext>
  )
}

interface SectionProps {
  /** Must be listed in the lesson's meta.ts, which also holds the title. */
  id: string
  tldr: ReactNode
  example: ReactNode
  figures?: ReactNode
  /** Puts the figures below the text at full width, for diagrams that need the room. */
  wide?: boolean
  /** The explanation, kept short. */
  children: ReactNode
}

/** One concept: TL;DR and example first, then a short explanation beside its figures. */
export function Section({ id, tldr, example, figures, wide = false, children }: SectionProps) {
  const lesson = useContext(LessonContext)
  if (!lesson) throw new Error('Section needs a LessonPage around it')
  return (
    <section className={`lesson-section ${wide ? 'wide' : ''}`} id={id}>
      <div className="prose">
        <h2>{sectionTitle(lesson, id)}</h2>
        <Tldr example={example}>{tldr}</Tldr>
        {children}
      </div>
      {figures && <div className="figures">{figures}</div>}
    </section>
  )
}

function sectionTitle(lesson: Lesson, id: string): string {
  const section = lesson.sections.find((s) => s.id === id)
  if (!section) throw new Error(`Section "${id}" is missing from ${lesson.id}/meta.ts`)
  return section.title
}

/** Marks a section as read once it crosses the middle of the screen. */
function useReadingProgress(lesson: Lesson) {
  const store = useProgressStore()
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) store.visitSection(lesson.id, entry.target.id)
        }
      },
      { rootMargin: '-50% 0px -49% 0px' },
    )
    for (const { id } of lesson.sections) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [store, lesson])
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
