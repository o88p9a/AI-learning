import { useState } from 'react'
import { percent } from '../../lessons/attention/format'
import {
  duration,
  finishChance,
  halfwayStep,
  runSucceeds,
  turnInputs,
  visibleTokens,
  weightMemory,
  type LayerKind,
} from '../model'

const TASKS = [5, 15, 60, 240, 480, 960, 1920, 3840]

/** What a 50% horizon means for shorter and longer tasks. */
export function FinishFigure({ name, horizon }: { name: string; horizon: number }) {
  return (
    <figure className="figure">
      <h3>Chance that {name} finishes a task</h3>
      <table className="bars">
        <thead>
          <tr>
            <th scope="col">Expert time</th>
            <th scope="col">Chance</th>
          </tr>
        </thead>
        <tbody>
          {TASKS.map((minutes) => {
            const chance = finishChance(minutes, horizon)
            return (
              <tr key={minutes}>
                <th scope="row">{duration(minutes)}</th>
                <td>
                  <span className="bar-track">
                    <span className="bar" style={{ width: `${chance * 80}%` }} />
                    {percent(chance)}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <figcaption>
        An illustrative curve through the measured 50% point. The real curve differs per model.
      </figcaption>
    </figure>
  )
}

/** Each square is a step, fading as the chance that the run is still right falls. */
export function RunStrip({ steps, stepSuccess, caught }: { steps: number; stepSuccess: number; caught: number }) {
  const halfway = halfwayStep(stepSuccess, caught)
  return (
    <figure className="figure">
      <h3>The run, step by step</h3>
      <div className="run-strip" role="img" aria-label={`${steps} steps, fading from right to wrong`}>
        {Array.from({ length: steps }, (_, i) => {
          const chance = runSucceeds(stepSuccess, i + 1, caught)
          return (
            <span
              key={i}
              className={i + 1 === halfway ? 'halfway' : undefined}
              style={{ '--w': chance }}
              title={`Step ${i + 1}: ${percent(chance)}`}
            />
          )
        })}
      </div>
      <p>
        {halfway <= steps
          ? `From step ${halfway}, outlined, the run is more likely wrong than right.`
          : `The run is still more likely right than wrong at the end. That would change at step ${halfway}.`}
      </p>
      <figcaption>The stronger the color, the higher the chance that everything so far is right.</figcaption>
    </figure>
  )
}

const START = 4_000
const ADDED = 1_500

/** Why agents read so many tokens: every turn sends the conversation again. */
export function TurnFigure() {
  const [turns, setTurns] = useState(12)
  const inputs = turnInputs(START, ADDED, turns)
  const total = inputs.reduce((sum, x) => sum + x, 0)
  const largest = inputs.at(-1) ?? 1
  const fresh = START + ADDED * (turns - 1)

  return (
    <figure className="figure">
      <h3>Tokens the model reads in each turn</h3>
      <label className="slider">
        <span>
          Turns in the task: <strong>{turns}</strong>
        </span>
        <input
          type="range"
          min={2}
          max={24}
          value={turns}
          onChange={(event) => setTurns(Number(event.currentTarget.value))}
        />
      </label>
      <div className="columns" role="img" aria-label={`Input grows from ${START} to ${largest} tokens`}>
        {inputs.map((tokens, i) => (
          <span key={i} className="column-slot" title={`Turn ${i + 1}: ${tokens.toLocaleString('en')} tokens`}>
            <span className="column stacked" style={{ height: `${(tokens / largest) * 130}px` }}>
              <span style={{ height: `${((i === 0 ? START : ADDED) / tokens) * 100}%` }} />
            </span>
          </span>
        ))}
      </div>
      <p className="row legend">
        <span className="key"><span className="swatch" />New in this turn</span>
        <span><span className="swatch again" />Sent again</span>
      </p>
      <p aria-live="polite">
        The model reads <strong>{total.toLocaleString('en')} tokens</strong>, but only{' '}
        {fresh.toLocaleString('en')} are new. The rest was sent before.
      </p>
      <figcaption>
        Example: {START.toLocaleString('en')} tokens to start, and {ADDED.toLocaleString('en')} more
        per turn.
      </figcaption>
    </figure>
  )
}

const WORDS = ['The', 'code', 'is', '4417', '.', 'Later', 'they', 'asked', 'for', 'the', 'code', ':']
const WINDOW = 4

/** One layer, one reading token: pick a token and see what it can read directly. */
export function ReaderFigure({ kind }: { kind: LayerKind }) {
  const [reader, setReader] = useState(WORDS.length - 1)
  const seen = visibleTokens(kind, reader, WINDOW)
  const canReadCode = reader >= 3 && reader - 3 < seen

  return (
    <figure className="figure">
      <h3>What one token can read in this layer</h3>
      <div className="strip" role="group" aria-label="Choose the token that reads">
        {WORDS.map((word, i) => {
          const visible = i <= reader && reader - i < seen
          return (
            <button
              key={i}
              type="button"
              className={`token ${visible ? 'strong' : ''} ${i > reader ? 'future' : ''}`}
              style={{ '--w': visible ? 1 : 0 }}
              aria-pressed={i === reader}
              onClick={() => setReader(i)}
            >
              {word}
            </button>
          )
        })}
      </div>
      <p aria-live="polite">
        “{WORDS[reader]}” reads {seen} {seen === 1 ? 'token' : 'tokens'}.{' '}
        {reader < 3
          ? 'The number “4417” has not come yet.'
          : canReadCode
            ? 'It can read “4417” directly.'
            : 'It cannot read “4417” here. Another layer has to carry it over.'}
      </p>
      <figcaption>
        Select a token. {kind === 'window' ? `This window is ${WINDOW} tokens wide.` : 'Full attention has no window.'}
      </figcaption>
    </figure>
  )
}

const BITS = [16, 8, 4]

export function MemoryFigure() {
  const [size, setSize] = useState(27)
  return (
    <figure className="figure">
      <h3>Memory for the weights</h3>
      <label className="slider">
        <span>
          Model size: <strong>{size} billion parameters</strong>
        </span>
        <input
          type="range"
          min={3}
          max={120}
          step={3}
          value={size}
          aria-valuetext={`${size} billion parameters`}
          onChange={(event) => setSize(Number(event.currentTarget.value))}
        />
      </label>
      <table className="bars">
        <thead>
          <tr>
            <th scope="col">Precision</th>
            <th scope="col">Memory</th>
          </tr>
        </thead>
        <tbody>
          {BITS.map((bits) => {
            const memory = weightMemory(size, bits)
            return (
              <tr key={bits} className={memory > 48 ? 'slowest' : undefined}>
                <th scope="row">{bits} bits</th>
                <td>
                  <span className="bar-track">
                    <span className="bar" style={{ width: `${(memory / 240) * 65}%` }} />
                    {Math.round(memory)} GB
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <figcaption>
        Parameters × bits ÷ 8. Pink does not fit in 48 GB. The KV cache and the system need room on
        top of this.
      </figcaption>
    </figure>
  )
}
