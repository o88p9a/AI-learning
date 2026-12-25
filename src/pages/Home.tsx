import { useState, type ChangeEvent } from 'react'
import { useProgress, useProgressStore } from '../components/ProgressContext'
import { PATH, PATH_LESSONS } from '../lessons/path'
import { findLesson, LESSONS, type Lesson } from '../lessons/registry'
import { bestAttempt, lessonProgress, type Progress } from '../lib/progress'
import { PAGES } from './pages'
import { SystemMap } from './SystemMap'

export function Home() {
  const { progress } = useProgress()
  const started = LESSONS.some((lesson) => lessonProgress(progress, lesson.id).sections.length > 0)
  const next = LESSONS.find((lesson) => readCount(progress, lesson) < lesson.sections.length)

  return (
    <div className="page">
      <h1 className="home-title">Learn how AI systems work, from zero</h1>
      <p className="home-intro">
        {PATH_LESSONS.length} interactive lessons for software engineers, from “What is an LLM?” to
        agents in production. Each concept starts with a TL;DR and an example, then lets you try it.
      </p>
      {next && (
        <a className="button home-next" href={`#/${next.id}`}>
          {started ? 'Continue with' : 'Start with'} “{next.title}”
        </a>
      )}
      <SystemMap />
      <LearningPath />
      <MorePages />
      <SavedProgress />
    </div>
  )
}

const readCount = (progress: Progress, lesson: Lesson): number => {
  const read = lessonProgress(progress, lesson.id).sections
  return lesson.sections.filter((section) => read.includes(section.id)).length
}

function LearningPath() {
  return (
    <section className="path-list" aria-labelledby="path-title">
      <h2 id="path-title">The learning path</h2>
      {PATH.map((stage) => (
        <section key={stage.id} className="stage">
          <div>
            <h3>{stage.title}</h3>
            <p>{stage.summary}</p>
          </div>
          <ol>
            {stage.lessons.map((entry) => {
              const lesson = findLesson(entry.id)
              return (
                <li key={entry.id} className={lesson ? undefined : 'planned'}>
                  <span className="lesson-number">{PATH_LESSONS.indexOf(entry) + 1}</span>
                  <div>
                    {lesson ? (
                      <a href={`#/${entry.id}`}>{entry.title}</a>
                    ) : (
                      <span>{entry.title}</span>
                    )}
                    <p>{entry.summary}</p>
                    <p className="lesson-status">
                      {lesson ? <Status lesson={lesson} /> : 'Planned'}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </section>
  )
}

function MorePages() {
  return PAGES.map((page) => (
    <section key={page.id} className="status">
      <div>
        <h2>{page.title}</h2>
        <p>{page.summary}</p>
      </div>
      <p>
        <a className="button quiet" href={`#/${page.id}`}>
          Open “{page.title}”
        </a>
      </p>
    </section>
  ))
}

function Status({ lesson }: { lesson: Lesson }) {
  const { progress } = useProgress()
  const read = readCount(progress, lesson)
  const total = lesson.sections.length
  const best = bestAttempt(lessonProgress(progress, lesson.id))
  if (read === 0 && !best) return `${total} sections, not started`
  return (
    <>
      <meter min={0} max={total} value={read} aria-label="Sections read" />
      {read} of {total} sections read
      {best && `, best quiz score ${best.score} of ${best.total}`}
    </>
  )
}

function SavedProgress() {
  const store = useProgressStore()
  const { status } = useProgress()
  const [message, setMessage] = useState('')

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `ai-learning-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    setMessage('Progress exported.')
  }

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    try {
      store.import(await file.text())
      setMessage('Progress imported and combined with what was here.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'This file could not be read.')
    }
    input.value = ''
  }

  return (
    <section className="saved">
      <h2>Your saved progress</h2>
      <p>
        {status === 'saved'
          ? 'Progress and quiz scores are saved in this browser only. Export a file to back them up or move them to another device.'
          : 'This browser is blocking storage, so progress will be lost when you close the tab. Export a file to keep it.'}
      </p>
      <div className="row">
        <button type="button" className="button quiet" onClick={exportFile}>
          Export progress
        </button>
        <label className="button quiet file">
          Import progress
          <input type="file" accept="application/json,.json" onChange={importFile} />
        </label>
      </div>
      <p role="status">{message}</p>
    </section>
  )
}
