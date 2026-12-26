import { useEffect, useState } from 'react'
import { useProgress } from '../components/ProgressContext'
import { progressId } from '../interview/practice'
import type { Progress } from '../lib/progress'
import { findLesson } from '../lessons/registry'
import { PAGES } from '../pages/pages'
import type { Account } from './account'
import { formatDuration, timePerDay, type StudySession } from './study'

const DAYS = 14
const FIRST_SHOWN = 6

/** When a signed-in learner studied, for how long, and what they did. */
export function StudyHistory({ account }: { account: Account }) {
  const [sessions, setSessions] = useState<readonly StudySession[] | 'loading' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    account.sessions().then(
      (list) => current && setSessions(list),
      () => current && setSessions('failed'),
    )
    return () => {
      current = false
    }
  }, [account, attempt])

  return (
    <section className="study">
      <h2>Your study sessions</h2>
      {sessions === 'loading' && <p role="status">Loading your sessions…</p>}
      {sessions === 'failed' && (
        <div className="row" role="alert">
          <p>Your sessions could not be loaded.</p>
          <button
            type="button"
            className="chip"
            onClick={() => {
              setSessions('loading')
              setAttempt(attempt + 1)
            }}
          >
            Try again
          </button>
        </div>
      )}
      {typeof sessions === 'object' &&
        (sessions.length === 0 ? (
          <p>Nothing here yet. Open a lesson, and the time you spend on it shows up here.</p>
        ) : (
          <History sessions={sessions} />
        ))}
    </section>
  )
}

function History({ sessions }: { sessions: readonly StudySession[] }) {
  const { progress } = useProgress()
  const [all, setAll] = useState(false)
  const shown = all ? sessions : sessions.slice(0, FIRST_SHOWN)
  return (
    <>
      <DayChart sessions={sessions} />
      <ol className="study-list">
        {shown.map((session) => (
          <li key={session.id}>
            <div className="study-when">
              <strong>{dayName(new Date(session.startedAt))}</strong>
              <span>
                {time(session.startedAt)}, {formatDuration(session.activeSeconds)}
              </span>
            </div>
            <Done session={session} progress={progress} />
          </li>
        ))}
      </ol>
      {!all && sessions.length > FIRST_SHOWN && (
        <button type="button" className="button quiet" onClick={() => setAll(true)}>
          Show {sessions.length - FIRST_SHOWN} earlier sessions
        </button>
      )}
    </>
  )
}

/** One bar per day. The list below has the same times in words. */
function DayChart({ sessions }: { sessions: readonly StudySession[] }) {
  const [today] = useState(() => new Date())
  const days = timePerDay(sessions, DAYS, today)
  const total = days.reduce((sum, { seconds }) => sum + seconds, 0)
  const most = Math.max(...days.map(({ seconds }) => seconds))
  const studied = days.filter(({ seconds }) => seconds > 0).length
  const longest = days.findIndex(({ seconds }) => seconds === most)

  return (
    <figure className="study-chart">
      <figcaption>
        {total > 0 ? (
          <>
            <strong>{formatDuration(total)}</strong> on {studied} of the last {DAYS} days
          </>
        ) : (
          `No study time in the last ${DAYS} days`
        )}
      </figcaption>
      {total > 0 && (
        <ol>
          {days.map(({ day, seconds }, i) => (
            <li key={day.toISOString()}>
              <span className="study-column">
                {seconds > 0 && (
                  <span className="study-bar" style={{ height: `${(seconds / most) * 100}%` }}>
                    <span className={`study-value ${i === longest ? 'always' : ''}`}>
                      {formatDuration(seconds)}
                    </span>
                  </span>
                )}
              </span>
              <span className="study-day" aria-hidden="true">
                {day.toLocaleDateString('en-GB', { weekday: 'narrow' })}
                <br />
                {day.getDate()}
              </span>
              <span className="visually-hidden">
                {dayName(day)}
                {seconds === 0 && ': none'}
              </span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  )
}

/** The lessons opened in a session, and the scores made in it. */
function Done({ session, progress }: { session: StudySession; progress: Progress }) {
  const pages = session.pages.flatMap((id) => {
    const page = findLesson(id) ?? PAGES.find((other) => other.id === id)
    return page ? [{ id, title: page.title }] : []
  })
  const attempts = Object.entries(progress.lessons).flatMap(([id, { attempts: made }]) =>
    made.filter(({ at }) => at >= session.startedAt && at <= session.lastActiveAt).map((attempt) => ({ id, ...attempt })),
  )
  const quizzes = attempts.filter(({ id }) => findLesson(id))
  const answers = attempts.filter(({ id }) => id.startsWith(progressId(''))).length
  return (
    <div className="study-done">
      {pages.length > 0 ? (
        <p>
          {pages.map(({ id, title }, i) => (
            <span key={id}>
              {i > 0 && ', '}
              <a href={`#/${id}`}>{title}</a>
            </span>
          ))}
        </p>
      ) : (
        <p>Looked around the site</p>
      )}
      {quizzes.map(({ id, at, score, total }) => (
        <p key={id + at}>
          Quiz on “{findLesson(id)?.title}”: {score} of {total}
        </p>
      ))}
      {answers > 0 && (
        <p>
          {answers} interview {answers === 1 ? 'question' : 'questions'} answered
        </p>
      )}
    </div>
  )
}

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

const dayName = (day: Date) =>
  day.toDateString() === new Date().toDateString()
    ? 'Today'
    : day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
