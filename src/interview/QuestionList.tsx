import { useProgress } from '../components/ProgressContext'
import { ProgressRing } from '../components/shell/ProgressRing'
import { QUESTION_LIST, TOPICS } from './list'
import { lastScore, LEVELS, listHref, nextQuestion, practised, questionHref } from './practice'
import type { Level } from './types'

export function QuestionList({ level }: { level: Level | undefined }) {
  const { progress } = useProgress()
  const questions = QUESTION_LIST.filter((question) => !level || question.level === level)
  const done = practised(progress, questions)
  const next = nextQuestion(progress, level)

  return (
    <div className="page plain-page">
      <h1 tabIndex={-1}>Practise for interviews</h1>
      <p className="page-lead">
        {QUESTION_LIST.length} open questions of the kind an AI engineering interview asks. Answer aloud or in
        writing, compare with a model answer, and tick off what you covered.
      </p>
      {next && (
        <div className="row iv-start">
          <a className="button" href={questionHref(next.id, level)}>
            {done === 0 ? 'Start' : done < questions.length ? 'Continue' : 'Practise your weakest'}
          </a>
          <span>
            {done} of {questions.length} {level && `${level.toLowerCase()} `}questions practised
          </span>
        </div>
      )}

      <nav className="iv-levels" aria-label="Level">
        <a className="chip" href={listHref()} aria-current={level ? undefined : 'true'}>
          All levels
        </a>
        {LEVELS.map((option) => (
          <a key={option} className="chip" href={listHref(option)} aria-current={option === level ? 'true' : undefined}>
            {option}
          </a>
        ))}
      </nav>

      {TOPICS.map((topic) => {
        const inTopic = questions.filter((question) => question.topic === topic.id)
        if (inTopic.length === 0) return null
        return (
          <section key={topic.id} className="iv-topic" aria-labelledby={`topic-${topic.id}`}>
            <div className="iv-topic-head">
              <h2 id={`topic-${topic.id}`}>{topic.title}</h2>
              <p>{topic.summary}</p>
              <p className="lesson-status">
                {practised(progress, inTopic)} of {inTopic.length} practised
              </p>
            </div>
            <ul>
              {inTopic.map((question) => {
                const last = lastScore(progress, question.id)
                return (
                  <li key={question.id}>
                    <a href={questionHref(question.id, level)}>
                      <ProgressRing share={last ? last.score / last.total : 0} />
                      <span>{question.question}</span>
                      <span className="iv-side">
                        {last && (
                          <span className="lesson-status">
                            {last.score} of {last.total} points
                          </span>
                        )}
                        <span className={`level-tag level-${question.level.toLowerCase()}`}>{question.level}</span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}

      <p className="note">
        These questions were written for this course, around the topics that public interview guides name. They
        were not reported from interviews at any company.
      </p>
    </div>
  )
}
