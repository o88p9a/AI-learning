import { useState, type ChangeEvent } from 'react'
import { useAccount, useAccountState } from '../account/AccountContext'
import { StudyHistory } from '../account/StudyHistory'
import { ProgressRing } from '../components/shell/ProgressRing'
import { useProgress, useProgressStore } from '../components/ProgressContext'
import { QUESTION_LIST } from '../interview/list'
import { practised } from '../interview/practice'
import { lessonStatus } from '../lib/lessonStatus'
import { PATH } from '../lessons/path'
import { findLesson, LESSONS } from '../lessons/registry'

export function ProgressPage() {
  const { progress } = useProgress()
  const account = useAccount()
  const member = useAccountState()?.kind === 'member'
  const all = LESSONS.map((lesson) => lessonStatus(progress, lesson))
  const scores = all.flatMap(({ best }) => (best ? [best.score / best.total] : []))
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length

  return (
    <div className="page plain-page">
      <h1>Your progress</h1>
      <dl className="totals">
        <div>
          <dt>Lessons finished</dt>
          <dd>
            {all.filter(({ done }) => done).length} of {LESSONS.length}
          </dd>
        </div>
        <div>
          <dt>Sections read</dt>
          <dd>
            {all.reduce((sum, { read }) => sum + read, 0)} of{' '}
            {all.reduce((sum, { total }) => sum + total, 0)}
          </dd>
        </div>
        <div>
          <dt>Best quiz scores, on average</dt>
          <dd>{scores.length ? `${Math.round(average * 100)}%` : 'No quiz taken yet'}</dd>
        </div>
        <div>
          <dt>Interview questions practised</dt>
          <dd>
            {practised(progress)} of {QUESTION_LIST.length}
          </dd>
        </div>
      </dl>

      {account && member && <StudyHistory account={account} />}

      <SavedProgress />

      <h2>Lesson by lesson</h2>
      <div className="scroll">
        <table className="progress-table">
          <thead>
            <tr>
              <th scope="col">Lesson</th>
              <th scope="col">Read</th>
              <th scope="col">Best quiz score</th>
            </tr>
          </thead>
          {PATH.map((stage) => (
            <tbody key={stage.id}>
              <tr>
                <th scope="rowgroup" colSpan={3}>
                  {stage.title}
                </th>
              </tr>
              {stage.lessons.map(({ id }) => {
                const lesson = findLesson(id)
                if (!lesson) return null
                const { read, total, best } = lessonStatus(progress, lesson)
                return (
                  <tr key={id}>
                    <td>
                      <a href={`#/${id}`}>
                        <ProgressRing share={read / total} />
                        {lesson.title}
                      </a>
                    </td>
                    <td>
                      {read} of {total}
                    </td>
                    <td>
                      {best ? `${best.score} of ${best.total}` : <a href={`#/${id}/quiz`}>Take it</a>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  )
}

function SavedProgress() {
  const store = useProgressStore()
  const { status } = useProgress()
  const account = useAccountState()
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
      <h2>Back it up or move it</h2>
      <p>
        {account?.kind === 'member'
          ? 'Progress and quiz scores are saved in your account, with a copy in this browser. You can also export them to a file.'
          : status === 'saved'
            ? 'Progress and quiz scores are saved in this browser only. Export a file to back them up or move them to another device.'
            : 'This browser is blocking storage, so progress will be lost when you close the tab. Export a file to keep it.'}
      </p>
      {account?.kind === 'guest' && (
        <p>
          Or <a href="#/account">sign in</a>, and they follow you to every device.
        </p>
      )}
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
