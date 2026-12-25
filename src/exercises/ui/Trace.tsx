import { useEffect, useState } from 'react'
import { DrillButton } from '../../components/drill/DrillDown'
import { duration } from '../numbers'
import type { Design, Exercise, Trace } from '../types'
import { partTopic } from './InsideView'

export interface Playback {
  /** Index of the span being played, or null when stopped. */
  step: number | null
  play(): void
  stop(): void
}

/** Steps through the spans, slower for longer ones, and stops when the design changes. */
export function usePlayback(trace: Trace, design: Design): Playback {
  const [run, setRun] = useState<{ step: number; design: Design } | null>(null)
  const step = run?.design === design ? run.step : null
  const total = trace.spans.reduce((sum, span) => sum + span.ms, 0)
  const ms = step === null ? undefined : trace.spans[step]?.ms
  const last = trace.spans.length - 1

  useEffect(() => {
    if (step === null || ms === undefined) return
    const pause = Math.min(1600, Math.max(350, (ms / total) * 4000))
    const timer = setTimeout(() => setRun(step < last ? { step: step + 1, design } : null), pause)
    return () => clearTimeout(timer)
  }, [step, ms, total, last, design])

  return { step, play: () => setRun({ step: 0, design }), stop: () => setRun(null) }
}

interface Props {
  exercise: Exercise
  trace: Trace
  playback: Playback
}

export function TraceView({ exercise, trace, playback }: Props) {
  const { step } = playback
  const { spans, readableAfter = spans.length } = trace
  const total = spans.reduce((sum, span) => sum + span.ms, 0)
  const parts = new Map(exercise.parts.map((part) => [part.id, part]))

  return (
    <section className="trace" aria-label="Request trace">
      <div className="trace-head">
        <div>
          <h3>Where the time goes</h3>
          <p>
            {trace.title}: {duration(total)}
          </p>
        </div>
        <button
          type="button"
          className="button quiet"
          onClick={step === null ? playback.play : playback.stop}
        >
          {step === null ? 'Play it on the board' : 'Stop'}
        </button>
      </div>
      <ol>
        {spans.map((span, i) => {
          const start = spans.slice(0, i).reduce((sum, earlier) => sum + earlier.ms, 0)
          const part = parts.get(span.part)!
          const state = [
            i === step && 'active',
            step !== null && i > step && 'later',
            i >= readableAfter && 'after',
          ]
          return (
            <li key={`${span.part} ${span.label}`} className={state.filter(Boolean).join(' ')}>
              <span className="trace-label">
                {span.label}{' '}
                <DrillButton className="trace-part" topic={partTopic(exercise, part)}>
                  {part.name}
                </DrillButton>
              </span>
              <span className="trace-track">
                <span
                  className="trace-bar"
                  style={{ left: `${(start / total) * 100}%`, width: `${(span.ms / total) * 100}%` }}
                />
              </span>
              <span className="trace-ms">{duration(span.ms)}</span>
            </li>
          )
        })}
      </ol>
      {readableAfter < spans.length && (
        <p className="note">The darker bar runs while the user is already reading.</p>
      )}
    </section>
  )
}
