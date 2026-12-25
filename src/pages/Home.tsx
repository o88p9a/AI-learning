import { useState, type ChangeEvent } from 'react'
import { useProgress, useProgressStore } from '../components/ProgressContext'
import { LESSON_ID, SECTIONS } from '../lessons/attention/sections'
import { bestAttempt, lessonProgress } from '../lib/progress'

export function Home() {
  return (
    <div className="page">
      <h1 className="home-title">How AI systems work, from the inside</h1>
      <p className="home-intro">
        Interactive lessons for engineers. Each one opens a component, lets you change its inputs,
        and checks what you understood. This is how the pieces fit together, and where each lesson
        belongs.
      </p>
      <SystemMap />
      <section className="status">
        <div>
          <h2>Where AI is going</h2>
          <p>Nine trends that change how these systems are built, with sources and diagrams.</p>
        </div>
        <p>
          <a className="button quiet" href="#/trends">
            See the trends
          </a>
        </p>
      </section>
      <LessonStatus />
      <DesignExercises />
      <SavedProgress />
    </div>
  )
}

function SystemMap() {
  return (
    <section className="map" aria-label="Course map">
      <div className="map-harness">
        <div className="map-text">
          <h2>Agent harness</h2>
          <p>Runs the loop: builds the prompt, calls the model, executes tools, repeats.</p>
          <p className="planned">Lessons planned</p>
        </div>
        <div className="map-inner">
          <div className="map-box">
            <h2>Retrieval (RAG)</h2>
            <p>Finds passages worth reading and puts them in the prompt.</p>
            <p className="planned">Lessons planned</p>
          </div>
          <div className="map-link" aria-hidden="true">
            <span>context</span>
          </div>
          <div className="map-box map-model">
            <h2>Language model</h2>
            <p>Reads every token so far and predicts the next one.</p>
            <a className="button" href={`#/${LESSON_ID}`}>
              Open “How attention works”
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function DesignExercises() {
  return (
    <section className="status">
      <div>
        <h2>Design AI systems</h2>
        <p>
          Six exercises from easy to hard. Build each system on a live board, meet its targets for
          speed, cost and quality, and then break it.
        </p>
      </div>
      <p>
        <a className="button" href="#/design">
          Open the exercises
        </a>
      </p>
    </section>
  )
}

function LessonStatus() {
  const lesson = lessonProgress(useProgress().progress, LESSON_ID)
  const best = bestAttempt(lesson)
  const latest = lesson.attempts.at(-1)
  const visited = SECTIONS.filter((section) => lesson.sections.includes(section.id)).length

  return (
    <section className="status">
      <div>
        <h2>How attention works</h2>
        <p>
          {visited === 0
            ? 'You have not started this lesson yet.'
            : `You have read ${visited} of ${SECTIONS.length} sections.`}
        </p>
        {best && latest && (
          <p>
            Best quiz score {best.score} of {best.total}, latest {latest.score} of {latest.total},{' '}
            {lesson.attempts.length} {lesson.attempts.length === 1 ? 'attempt' : 'attempts'}.
          </p>
        )}
      </div>
      <ol className="section-list">
        {SECTIONS.map((section) => {
          const done = lesson.sections.includes(section.id)
          return (
            <li key={section.id} className={done ? 'done' : undefined}>
              <a href={`#/${LESSON_ID}/${section.id}`}>{section.title}</a>
              {done && <span className="visually-hidden"> (read)</span>}
            </li>
          )
        })}
      </ol>
    </section>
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
