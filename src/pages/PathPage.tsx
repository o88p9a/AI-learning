import { useEffect } from 'react'
import { ProgressRing } from '../components/shell/ProgressRing'
import { useProgress } from '../components/ProgressContext'
import { lessonStatus, type LessonStatus } from '../lib/lessonStatus'
import { PATH } from '../lessons/path'
import { findLesson, LESSONS } from '../lessons/registry'

/** Every lesson, grouped by stage. `#/path/agents` opens at a stage. */
export function PathPage({ stage: open }: { stage: string | undefined }) {
  const { progress } = useProgress()

  useEffect(() => {
    if (open) document.getElementById(`stage-${open}`)?.scrollIntoView()
  }, [open])

  return (
    <div className="page plain-page">
      <h1>All lessons</h1>
      <p className="page-lead">
        {LESSONS.length} lessons in five stages. They build on each other, and each one also stands
        on its own if you already know what comes before.
      </p>
      {PATH.map((stage) => {
        const planned = stage.lessons.filter(({ id }) => !findLesson(id))
        return (
          <section key={stage.id} id={`stage-${stage.id}`} className="stage">
            <div className="stage-head">
              <h2>{stage.title}</h2>
              <p>{stage.summary}</p>
            </div>
            <ol>
              {stage.lessons.map((entry) => {
                const lesson = findLesson(entry.id)
                if (!lesson) return null
                const status = lessonStatus(progress, lesson)
                return (
                  <li key={entry.id}>
                    <a href={`#/${entry.id}`}>
                      <ProgressRing share={status.read / status.total} />
                      <span>
                        <strong>
                          {LESSONS.indexOf(lesson) + 1}. {entry.title}
                        </strong>
                        <span>{entry.summary}</span>
                        <span className="lesson-status">{describe(status)}</span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
            {planned.length > 0 && (
              <p className="stage-planned">
                Planned: {planned.map(({ title }) => title).join('; ')}
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}

function describe({ read, total, done, best }: LessonStatus): string {
  const reading = done ? 'Finished' : read ? `${read} of ${total} sections read` : `${total} sections`
  return best ? `${reading}, best quiz score ${best.score} of ${best.total}` : reading
}
