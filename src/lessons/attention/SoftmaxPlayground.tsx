import { useState } from 'react'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { DrillButton } from '../../components/drill/DrillDown'
import { SoftmaxArithmetic } from './calculations'
import { CASES } from './cases'
import { softmax } from './examples/softmax'
import { number, percent } from './format'

const NAMES = ['server', 'request', 'it']

export function SoftmaxPlayground() {
  const [scores, setScores] = useState([4, 2, 1])
  const [temperature, setTemperature] = useState(1)
  const shares = softmax(scores, temperature)

  return (
    <DiagramFigure title="Try your own scores" example={CASES.playground}>
      <div className="playground">
        {NAMES.map((name, i) => (
          <label key={name} className="slider">
            <span>
              {name}: <strong>{number(scores[i] ?? 0)}</strong>
            </span>
            <input
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={scores[i]}
              onChange={(e) => {
                const next = Number(e.currentTarget.value)
                setScores(scores.map((s, j) => (j === i ? next : s)))
              }}
            />
            <span className="bar-track">
              <span className="bar" style={{ width: `${(shares[i] ?? 0) * 80}%` }} />
              {percent(shares[i] ?? 0)}
            </span>
          </label>
        ))}
      </div>
      <label className="slider">
        <span>
          Temperature: <strong>{number(temperature)}</strong>
        </span>
        <input
          type="range"
          min={0.1}
          max={3}
          step={0.1}
          value={temperature}
          onChange={(e) => setTemperature(Number(e.currentTarget.value))}
        />
      </label>
      <div className="row">
        <button
          type="button"
          className="chip"
          onClick={() => setScores(scores.map((s) => Math.min(5, s + 1)))}
          disabled={Math.max(...scores) > 4}
        >
          Add 1 to every score
        </button>
        <button
          type="button"
          className="chip"
          onClick={() => {
            setScores([4, 2, 1])
            setTemperature(1)
          }}
        >
          Reset
        </button>
        <DrillButton
          topic={{
            title: 'The arithmetic of softmax',
            content: <SoftmaxArithmetic names={NAMES} scores={scores} temperature={temperature} />,
          }}
        >
          Show the arithmetic
        </DrillButton>
      </div>
      <figcaption>
        Temperature divides the scores first. It is the same setting that LLM APIs offer, where it
        acts on the scores for the next token: low values make the top choice near certain, high
        values even things out.
      </figcaption>
    </DiagramFigure>
  )
}
