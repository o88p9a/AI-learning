import { useEffect, useRef, useState } from 'react'

export interface QuizOption {
  text: string
  /** Shown when this option is picked: why it is right, or what the slip was. */
  why: string
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: readonly QuizOption[]
  answer: number
  /** The section that covers this, offered after a wrong answer. */
  review: { href: string; title: string }
}

export interface QuizResult {
  score: number
  total: number
  missed: string[]
}

interface Props {
  questions: readonly QuizQuestion[]
  onFinish(result: QuizResult): void
}

export function Quiz({ questions, onFinish }: Props) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [missed, setMissed] = useState<string[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    // Move focus with the content, but not on first render.
    if (moved.current) heading.current?.focus()
  }, [index])

  const total = questions.length
  const question = questions[index]

  const goTo = (next: number) => {
    moved.current = true
    setPicked(null)
    setIndex(next)
  }

  if (!question) {
    const score = total - missed.length
    return (
      <div className="quiz">
        <h3 ref={heading} tabIndex={-1}>
          You got {score} of {total}
        </h3>
        {missed.length === 0 ? (
          <p>Every answer was right.</p>
        ) : (
          <>
            <p>These are worth another look:</p>
            <ul>
              {questions
                .filter((q) => missed.includes(q.id))
                .map((q) => (
                  <li key={q.id}>
                    {q.prompt} <a href={q.review.href}>Review “{q.review.title}”</a>
                  </li>
                ))}
            </ul>
          </>
        )}
        <button
          type="button"
          className="button"
          onClick={() => {
            setMissed([])
            goTo(0)
          }}
        >
          Retake the quiz
        </button>
      </div>
    )
  }

  const correct = picked === question.answer
  const pick = (option: number) => {
    if (picked !== null) return
    setPicked(option)
    if (option !== question.answer) setMissed([...missed, question.id])
  }
  const next = () => {
    if (index + 1 === total) onFinish({ score: total - missed.length, total, missed })
    goTo(index + 1)
  }

  return (
    <div className="quiz">
      <p className="quiz-count">
        Question {index + 1} of {total}
      </p>
      <h3 ref={heading} tabIndex={-1}>
        {question.prompt}
      </h3>
      <ul className="options">
        {question.options.map((option, i) => {
          const state =
            picked === null ? '' : i === question.answer ? 'right' : i === picked ? 'wrong' : 'other'
          return (
            <li key={option.text}>
              <button
                type="button"
                className={`option ${state}`}
                aria-disabled={picked !== null}
                onClick={() => pick(i)}
              >
                <span>{option.text}</span>
                {state === 'right' && <strong>Correct answer</strong>}
                {state === 'wrong' && <strong>Your answer</strong>}
              </button>
            </li>
          )
        })}
      </ul>
      <div role="status">
        {picked !== null && (
          <div className="feedback">
            <p>
              <strong>{correct ? 'Right.' : 'Not quite.'}</strong> {question.options[picked]?.why}
            </p>
            {!correct && (
              <p>
                {question.options[question.answer]?.why}{' '}
                <a href={question.review.href}>Review “{question.review.title}”</a>
              </p>
            )}
          </div>
        )}
      </div>
      {picked !== null && (
        <button type="button" className="button" onClick={next}>
          {index + 1 === total ? 'See your score' : 'Next question'}
        </button>
      )}
    </div>
  )
}
