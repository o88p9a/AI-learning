import { useEffect, useRef } from 'react'
import type { PageProps } from '../pages/pages'
import { ANSWERS } from './answers'
import './interview.css'
import { findQuestion } from './list'
import { parseLevel } from './practice'
import { QuestionList } from './QuestionList'
import { QuestionPage } from './QuestionPage'

/** Everything under `#/interview`. Loaded on demand, because the answers carry a lot of text. */
export default function InterviewPages({ section, step }: PageProps) {
  const question = findQuestion(section)
  const content = useRef<HTMLDivElement>(null)
  const shown = useRef(question?.id)

  useEffect(() => {
    if (shown.current === question?.id) return
    shown.current = question?.id
    window.scrollTo(0, 0)
    content.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [question])

  return (
    <div ref={content}>
      {question ? (
        <QuestionPage key={question.id} question={question} answer={ANSWERS[question.id]} level={parseLevel(step)} />
      ) : (
        <QuestionList level={parseLevel(section)} />
      )}
    </div>
  )
}
