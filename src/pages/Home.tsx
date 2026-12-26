import { ProgressRing } from '../components/shell/ProgressRing'
import { useProgress } from '../components/ProgressContext'
import { EXERCISE_LIST } from '../exercises/summaries'
import { QUESTION_LIST, TOPICS } from '../interview/list'
import { practised } from '../interview/practice'
import { lessonStatus } from '../lib/lessonStatus'
import { PATH } from '../lessons/path'
import { findLesson, LESSONS } from '../lessons/registry'
import { TREND_LIST } from '../trends/summaries'
import { SystemMap } from './SystemMap'

export function Home() {
  const { progress } = useProgress()
  const statuses = LESSONS.map((lesson) => ({ lesson, ...lessonStatus(progress, lesson) }))
  const finished = statuses.filter(({ done }) => done).length
  const started = statuses.some(({ read }) => read > 0)
  // The lesson someone is in the middle of, before the first one they have not opened.
  const next = statuses.find(({ read, done }) => read > 0 && !done) ?? statuses.find((s) => !s.done)

  return (
    <>
      <div className="hero home-hero">
        <div className="page">
          <div className="home-intro">
            <h1>Learn how AI systems work, from zero</h1>
            <p>
              For software engineers. {LESSONS.length} interactive lessons take you from “What is an
              LLM?” to running agents in production, with diagrams you can play and take apart.
            </p>
            <div className="row">
              {next && (
                <a className="button" href={`#/${next.lesson.id}`}>
                  {started ? 'Continue with' : 'Start with'} “{next.lesson.title}”
                </a>
              )}
              <a className="button quiet" href="#/path">
                See all lessons
              </a>
            </div>
            {started && (
              <p className="home-progress">
                {finished} of {LESSONS.length} lessons finished.{' '}
                <a href="#/progress">See your progress</a>
              </p>
            )}
          </div>
          <SystemMap />
        </div>
      </div>

      <div className="page">
        <section className="home-section" aria-labelledby="stages-title">
          <h2 id="stages-title">Five stages, from the first idea to production</h2>
          <ol className="stage-row">
            {PATH.map((stage) => {
              const lessons = stage.lessons.flatMap(({ id }) => findLesson(id) ?? [])
              const done = lessons.filter((lesson) => lessonStatus(progress, lesson).done).length
              return (
                <li key={stage.id}>
                  <a href={`#/path/${stage.id}`}>
                    <ProgressRing share={done / lessons.length} />
                    <strong>{stage.title}</strong>
                    <span>{stage.summary}</span>
                    <span className="lesson-status">
                      {done ? `${done} of ${lessons.length} lessons finished` : `${lessons.length} lessons`}
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="home-section" aria-labelledby="design-title">
          <div className="home-head">
            <h2 id="design-title">Design a system, then break it</h2>
            <p>
              Put the parts on a live board, meet the targets for speed, cost and quality, and see
              what survives when something fails.
            </p>
          </div>
          <ul className="exercise-row">
            {EXERCISE_LIST.map(({ id, title, level, summary }) => (
              <li key={id}>
                <a href={`#/design/${id}`}>
                  <span className={`level-tag level-${level.toLowerCase()}`}>{level}</span>
                  <strong>{title}</strong>
                  <span>{summary}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-section" aria-labelledby="interview-title">
          <div className="home-head">
            <h2 id="interview-title">Practise for the interview</h2>
            <p>
              {QUESTION_LIST.length} open questions with model answers. Answer aloud, read what you said, and see
              which points you missed.
            </p>
            <p>
              <a className="button" href="#/interview">
                Practise a question
              </a>
            </p>
          </div>
          <ul className="topic-row">
            {TOPICS.map((topic) => {
              const questions = QUESTION_LIST.filter((question) => question.topic === topic.id)
              const done = practised(progress, questions)
              return (
                <li key={topic.id}>
                  <strong>{topic.title}</strong>
                  <span className="lesson-status">
                    {done ? `${done} of ${questions.length} practised` : `${questions.length} questions`}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="home-section" aria-labelledby="trends-title">
          <div className="home-head">
            <h2 id="trends-title">Where AI is going</h2>
            <p>
              Nine trends that change how these systems are built. Each one says what to do about it
              and how sure it is, with its sources.
            </p>
          </div>
          <ul className="trend-row">
            {TREND_LIST.map(({ id, title }) => (
              <li key={id}>
                <a href={`#/trends/${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
