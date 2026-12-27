import { useState } from 'react'
import { DiagramFigure } from '../components/diagrams/DiagramFrame'
import { DrillButton, useDrillDown } from '../components/drill/DrillDown'
import { Choice } from '../lessons/attention/Sentence'
import { CASES } from './cases'
import { HORIZONS, RELIABLE_MINUTES } from './data'
import { duration, longDate } from './model'
import { modelTopic } from './topics/harness'

type Scale = 'log' | 'linear'

const START = Date.parse('2023-01-01')
const END = Date.parse('2026-07-01')
const YEARS = [2023, 2024, 2025, 2026]
const TICKS: Record<Scale, readonly number[]> = {
  log: [1, 10, 60, 600],
  linear: [240, 480, 720, 960, 1200],
}
const TOP = { log: 4000, linear: 1300 }

const across = (iso: string) => ((Date.parse(iso) - START) / (END - START)) * 100

const up = (minutes: number, scale: Scale) => {
  const share = scale === 'log' ? Math.log(minutes) / Math.log(TOP.log) : minutes / TOP.linear
  return Math.min(1, share) * 100
}

/** The opening figure: every record holder since GPT-4, on either scale. */
export function HorizonChart() {
  const [scale, setScale] = useState<Scale>('log')
  const [index, setIndex] = useState(HORIZONS.length - 1)
  const openTopic = useDrillDown()
  const selected = HORIZONS[index]
  if (!selected) return null
  const line = HORIZONS.map((x) => `${across(x.released)},${100 - up(x.minutes, scale)}`).join(' ')

  return (
    <DiagramFigure
      title="The longest task a model finishes half the time"
      heading="h2"
      example={CASES.horizon}
      className="horizon"
    >
      <div className="horizon-plot" role="group" aria-label="Longest task finished half the time, by model">
        {TICKS[scale].map((tick) => (
          <span key={tick} className="horizon-tick" style={{ bottom: `${up(tick, scale)}%` }}>
            <span>{duration(tick)}</span>
          </span>
        ))}
        <span className="horizon-limit" style={{ bottom: `${up(RELIABLE_MINUTES, scale)}%` }}>
          <span>Above 16 hours: unreliable</span>
        </span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={line} vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          className="horizon-range"
          style={{
            left: `${across(selected.released)}%`,
            bottom: `${up(selected.low, scale)}%`,
            height: `${up(selected.high, scale) - up(selected.low, scale)}%`,
          }}
        />
        {HORIZONS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            className="horizon-dot"
            style={{ left: `${across(x.released)}%`, bottom: `${up(x.minutes, scale)}%` }}
            aria-pressed={i === index}
            aria-label={`${x.name}: ${duration(x.minutes)}`}
            title={`${x.name}: ${duration(x.minutes)}`}
            onClick={() => {
              setIndex(i)
              openTopic(modelTopic(x))
            }}
          />
        ))}
      </div>
      <div className="horizon-years" aria-hidden="true">
        {YEARS.map((year) => (
          <span key={year} style={{ left: `${across(`${year}-01-01`)}%` }}>
            {year}
          </span>
        ))}
      </div>
      <p className="readout" aria-live="polite">
        <span>
          <strong>{selected.name}</strong>, released {longDate(selected.released)}, finishes half of
          the tasks that take an expert <strong>{duration(selected.minutes)}</strong>. METR’s 95%
          range is {duration(selected.low)} to {duration(selected.high)}.
        </span>
      </p>
      <div className="row">
        <Choice
          legend="Scale"
          options={[
            { value: 'log', label: 'Logarithmic' },
            { value: 'linear', label: 'Linear' },
          ]}
          value={scale}
          onChange={setScale}
        />
        <button
          type="button"
          className="chip"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Previous model
        </button>
        <button
          type="button"
          className="chip"
          disabled={index === HORIZONS.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Next model
        </button>
        <DrillButton topic={modelTopic(selected)}>What this number means</DrillButton>
      </div>
    </DiagramFigure>
  )
}
