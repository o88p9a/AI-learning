import { DiagramFrame } from '../../components/diagrams/DiagramFrame'
import { useDrillDown } from '../../components/drill/DrillDown'
import { view } from '../engine'
import type { Design, Dial, Exercise, Metric } from '../types'
import { Board } from './Board'
import { partTopic } from './InsideView'
import { Inspector } from './Inspector'
import { TraceView, usePlayback } from './Trace'
import { WalkView } from './WalkView'

interface Props {
  exercise: Exercise
  design: Design
  selected: string
  /** Parts where an incident got through. */
  broken: readonly string[]
  onChange(design: Design): void
  onSelect(part: string): void
}

/** The board with its live targets, the part being inspected, and a request played through it. */
export function Workbench({ exercise, design, selected, broken, onChange, onSelect }: Props) {
  const { metrics, trace } = exercise.evaluate(view(design))
  const playback = usePlayback(trace, design)
  const openTopic = useDrillDown()
  const spares = exercise.parts.filter((part) => !design.parts.includes(part.id))
  const dials = exercise.dials.filter((dial) => design.parts.includes(dial.part))

  return (
    <div className="workbench">
      <section className="targets" aria-label="Targets">
        <p role="status" className="targets-count">
          {metrics.filter((metric) => metric.ok).length} of {metrics.length} targets met
        </p>
        <ul>
          {metrics.map((metric) => (
            <Target key={metric.id} metric={metric} />
          ))}
        </ul>
      </section>

      <div className="workbench-main">
        <div className="workbench-board">
          <DiagramFrame
            title="Your design"
            example={{ ...exercise.walk, steps: [] }}
            className="board-figure"
          >
            {(tab) =>
              tab === 'case' ? (
                <WalkView
                  key={design.parts.join()}
                  exercise={exercise}
                  design={design}
                  broken={broken}
                />
              ) : (
                <>
                  <Board
                    exercise={exercise}
                    design={design}
                    selected={selected}
                    active={
                      playback.step === null ? undefined : trace.spans[playback.step]?.part
                    }
                    broken={broken}
                    onSelect={(id) => {
                      const part = exercise.parts.find((candidate) => candidate.id === id)
                      if (part && id === selected) openTopic(partTopic(exercise, part))
                      else onSelect(id)
                    }}
                  />
                  <p className="note">
                    Select a part to change it, and select it again to look inside. Dashed lines run
                    in the background.
                  </p>
                </>
              )
            }
          </DiagramFrame>
          <section className="tray" aria-label="Parts you can add">
            <h3>Parts you can add</h3>
            {spares.length === 0 ? (
              <p>Every part is on the board. Do you need them all?</p>
            ) : (
              <div className="row">
                {spares.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    className="chip"
                    aria-pressed={part.id === selected}
                    onClick={() => onSelect(part.id)}
                  >
                    {part.name}
                  </button>
                ))}
              </div>
            )}
          </section>
          <section className="design-dials" aria-label="Numbers to choose">
            {dials.map((dial) => (
              <DialControl
                key={dial.id}
                dial={dial}
                value={design.dials[dial.id] ?? dial.start}
                onChange={(value) =>
                  onChange({ ...design, dials: { ...design.dials, [dial.id]: value } })
                }
              />
            ))}
          </section>
        </div>
        <Inspector exercise={exercise} design={design} selected={selected} onChange={onChange} />
      </div>

      <TraceView exercise={exercise} trace={trace} playback={playback} />
    </div>
  )
}

function Target({ metric }: { metric: Metric }) {
  return (
    <li className={metric.ok ? 'met' : 'missed'}>
      <details>
        <summary>
          <span className="target-label">{metric.label}</span>
          <strong>{metric.shown}</strong>
          <span className="target-goal">
            <span className="target-mark">{metric.ok ? 'Met' : 'Missed'}</span> {metric.target}
          </span>
        </summary>
        <p>{metric.how}</p>
      </details>
    </li>
  )
}

interface DialProps {
  dial: Dial
  value: number
  onChange(value: number): void
}

function DialControl({ dial, value, onChange }: DialProps) {
  const shown = value.toLocaleString('en-US')
  const text = dial.unit === '$' ? `$${shown}` : dial.unit ? `${shown} ${dial.unit}` : shown
  return (
    <label className="slider">
      <span>
        {dial.label}: <strong>{text}</strong>
      </span>
      <input
        type="range"
        min={dial.min}
        max={dial.max}
        step={dial.step}
        value={value}
        aria-valuetext={text}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  )
}
