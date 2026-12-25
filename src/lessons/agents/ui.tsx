import { useState, type ReactNode } from 'react'
import './agents.css'

export function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: readonly { id: NoInfer<T>; name: string }[]
  value: T
  onChange(value: NoInfer<T>): void
}) {
  return (
    <div className="choice" role="group" aria-label={legend}>
      <span className="choice-legend">{legend}</span>
      {options.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  )
}

export function Check({
  label,
  checked,
  onChange,
}: {
  label: ReactNode
  checked: boolean
  onChange(checked: boolean): void
}) {
  return (
    <label className="check agent-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange(value: number): void
}) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

export interface Bar {
  label: string
  value: number
  text: string
}

export function Bars({ bars, max }: { bars: readonly Bar[]; max?: number }) {
  const top = max ?? Math.max(...bars.map((bar) => bar.value))
  return (
    <ul className="agent-bars">
      {bars.map((bar) => (
        <li key={bar.label}>
          <span>{bar.label}</span>
          <strong>{bar.text}</strong>
          <span className="bar" style={{ width: `${Math.min(100, (bar.value / top) * 100)}%` }} />
        </li>
      ))}
    </ul>
  )
}

export interface SortItem {
  text: string
  /** An option id. */
  answer: string
  why: string
}

/** Put each case in the right group. Feedback comes at once. */
export function SortExercise({
  title,
  options,
  items,
}: {
  title: string
  options: readonly { id: string; name: string }[]
  items: readonly SortItem[]
}) {
  const [picked, setPicked] = useState<Record<number, string>>({})
  const right = items.filter((item, i) => picked[i] === item.answer).length

  return (
    <div className="figure">
      <h3>{title}</h3>
      <ol className="sort">
        {items.map((item, i) => {
          const choice = picked[i]
          return (
            <li key={item.text}>
              <p>{item.text}</p>
              <div className="choice" role="group" aria-label={item.text}>
                {options.map(({ id, name }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={choice === id}
                    onClick={() => setPicked({ ...picked, [i]: id })}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <p role="status" className="sort-why">
                {choice && (
                  <>
                    <strong>{choice === item.answer ? 'Right.' : 'Try again.'}</strong>{' '}
                    {choice === item.answer && item.why}
                  </>
                )}
              </p>
            </li>
          )
        })}
      </ol>
      <p>
        {right} of {items.length} in the right place.
      </p>
    </div>
  )
}

export interface Source {
  title: string
  publisher: string
  date: string
  href: string
}

export function Sources({ sources }: { sources: readonly Source[] }) {
  return (
    <div className="sources">
      <h3>Read the originals</h3>
      <ul>
        {sources.map((source) => (
          <li key={source.href}>
            <a href={source.href}>{source.title}</a> ({source.publisher}, {source.date})
          </li>
        ))}
      </ul>
    </div>
  )
}
