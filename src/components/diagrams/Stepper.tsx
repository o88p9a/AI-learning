import type { KeyboardEvent, ReactNode } from 'react'
import type { Player } from './usePlayer'
import './player.css'

interface Props {
  player: Player
  /** One title for each step, read out by screen readers and shown on hover. */
  titles: readonly string[]
  /** Leave out where the steps depend on the reader's choices and playing makes no sense. */
  canPlay?: boolean
}

const PLAY = 'M5 3.5v13l11-6.5z'
const PAUSE = 'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z'
const AGAIN = 'M10 4a6 6 0 1 1-5.6 3.8M4.2 3.4v4.4h4.4'

/** The controls every step-by-step diagram shares: play, back, next, and a bar for each step. */
export function Stepper({ player, titles, canPlay = true }: Props) {
  const { index, count, playing, duration, go, play, pause } = player
  const atEnd = index === count - 1

  const keys = (event: KeyboardEvent) => {
    const step = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    go(step)
  }

  return (
    <div className="player" role="group" aria-label="Steps">
      <ol className="player-timeline">
        {titles.map((title, i) => (
          <li key={i}>
            <button
              type="button"
              aria-label={`Step ${i + 1}: ${title}`}
              title={title}
              aria-current={i === index ? 'step' : undefined}
              className={i < index ? 'done' : undefined}
              onClick={() => go(i)}
              onKeyDown={keys}
            >
              <span
                key={playing && i === index ? 'filling' : 'still'}
                className={playing && i === index ? 'filling' : undefined}
                style={playing && i === index ? { animationDuration: `${duration}ms` } : undefined}
              />
            </button>
          </li>
        ))}
      </ol>
      <div className="player-row">
        {canPlay && (
          <button
            type="button"
            className="button player-play"
            onClick={playing ? pause : play}
            onKeyDown={keys}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className={atEnd && !playing ? 'line' : undefined}>
              <path d={playing ? PAUSE : atEnd ? AGAIN : PLAY} />
            </svg>
            {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
          </button>
        )}
        <button
          type="button"
          className="button quiet"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          onKeyDown={keys}
        >
          Back
        </button>
        <button
          type="button"
          className={`button ${canPlay ? 'quiet' : ''}`}
          disabled={atEnd}
          onClick={() => go(index + 1)}
          onKeyDown={keys}
        >
          Next
        </button>
        <span className="player-count">
          {index + 1} of {count}
        </span>
      </div>
    </div>
  )
}

/** What goes in and out of a step, and what to watch for. Every line is optional. */
export interface Facts {
  in?: ReactNode
  out?: ReactNode
  /** Rough time, size or price. */
  cost?: ReactNode
  /** What goes wrong here in practice. */
  risk?: ReactNode
}

const FACT_NAMES = {
  in: 'Goes in',
  out: 'Comes out',
  cost: 'Costs',
  risk: 'Goes wrong when',
} as const satisfies Record<keyof Facts, string>

export function FactList({ facts }: { facts: Facts | undefined }) {
  const names = (Object.keys(FACT_NAMES) as (keyof Facts)[]).filter((name) => facts?.[name])
  if (!facts || names.length === 0) return null
  return (
    <dl className="step-facts">
      {names.map((name) => (
        <div key={name} className={`fact-${name}`}>
          <dt>{FACT_NAMES[name]}</dt>
          <dd>{facts[name]}</dd>
        </div>
      ))}
    </dl>
  )
}

export function StepDetail({
  title,
  text,
  code,
  facts,
  general,
  quiet = false,
}: {
  title: string
  text: ReactNode
  code?: string | undefined
  facts?: Facts | undefined
  /** What this step is called in general, shown with a real case. */
  general?: string | undefined
  /** Keeps screen readers from announcing steps that nobody asked for. */
  quiet?: boolean
}) {
  return (
    <div className="step-detail" role={quiet ? undefined : 'status'}>
      {general && <p className="case-general">In general: {general}</p>}
      <h4>{title}</h4>
      <p>{text}</p>
      {code && (
        <pre>
          <code>{code}</code>
        </pre>
      )}
      <FactList facts={facts} />
    </div>
  )
}
