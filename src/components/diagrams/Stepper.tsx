import type { ReactNode } from 'react'

interface Props {
  index: number
  count: number
  onChange(index: number): void
}

/** Sits between a diagram and its explanation, so the buttons stay put while the text changes. */
export function Stepper({ index, count, onChange }: Props) {
  return (
    <div className="stepper">
      <button
        type="button"
        className="button quiet"
        disabled={index === 0}
        onClick={() => onChange(index - 1)}
      >
        Back
      </button>
      <span>
        {index + 1} of {count}
      </span>
      {index === count - 1 ? (
        <button type="button" className="button quiet" onClick={() => onChange(0)}>
          Start over
        </button>
      ) : (
        <button type="button" className="button" onClick={() => onChange(index + 1)}>
          Next
        </button>
      )}
    </div>
  )
}

export function StepDetail({
  title,
  text,
  code,
}: {
  title: string
  text: ReactNode
  code?: string | undefined
}) {
  return (
    <div className="step-detail" role="status">
      <h4>{title}</h4>
      <p>{text}</p>
      {code && (
        <pre>
          <code>{code}</code>
        </pre>
      )}
    </div>
  )
}
