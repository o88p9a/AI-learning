import { useState, type FormEvent } from 'react'
import type { SizingQuestion } from '../types'

interface Props {
  questions: readonly SizingQuestion[]
  onSolved(): void
}

export function Sizing({ questions, onSolved }: Props) {
  const [solved, setSolved] = useState<string[]>([])

  const solve = (id: string) => {
    if (solved.includes(id)) return
    setSolved([...solved, id])
    if (solved.length + 1 === questions.length) onSolved()
  }

  return (
    <ol className="sizing">
      {questions.map((question) => (
        <Question key={question.id} question={question} onSolved={() => solve(question.id)} />
      ))}
    </ol>
  )
}

const VERDICTS = {
  right: 'Right.',
  low: 'Too low.',
  high: 'Too high.',
  unclear: 'Enter a number, such as 1500.',
}

/** Reads "1,500", "$1500" and "3,9", which people type for the same kinds of numbers. */
function readNumber(text: string): number {
  const cleaned = text
    .replace(/[\s$%]/g, '')
    .replace(/,(?=\d{3}(\D|$))/g, '')
    .replace(',', '.')
  return cleaned === '' ? Number.NaN : Number(cleaned)
}

function Question({ question, onSolved }: { question: SizingQuestion; onSolved(): void }) {
  const [text, setText] = useState('')
  const [verdict, setVerdict] = useState<keyof typeof VERDICTS | null>(null)
  const [revealed, setRevealed] = useState(false)
  const { id, answer, tolerance } = question

  const check = (event: FormEvent) => {
    event.preventDefault()
    const value = readNumber(text)
    if (Number.isNaN(value)) return setVerdict('unclear')
    if (Math.abs(value - answer) > answer * tolerance) return setVerdict(value < answer ? 'low' : 'high')
    setVerdict('right')
    // Typing in the answer after reading it is fine, but it isn't solving it.
    if (!revealed) onSolved()
  }

  return (
    <li>
      <form onSubmit={check}>
        <label htmlFor={`size-${id}`}>{question.prompt}</label>
        <div className="row">
          <input
            id={`size-${id}`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(event) => {
              setText(event.currentTarget.value)
              setVerdict(null)
            }}
          />
          <span>{question.unit}</span>
          <button type="submit" className="button">
            Check
          </button>
          {verdict !== 'right' && !revealed && (
            <button type="button" className="button quiet" onClick={() => setRevealed(true)}>
              Show the working
            </button>
          )}
        </div>
      </form>
      <div role="status">
        {verdict && (
          <p className={`design-verdict ${verdict === 'right' ? 'right' : 'wrong'}`}>{VERDICTS[verdict]}</p>
        )}
        {(verdict === 'right' || revealed) && <p>{question.working}</p>}
      </div>
    </li>
  )
}
