import { useState } from 'react'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { DrillButton, useDrillDown } from '../../components/drill/DrillDown'
import { attend, type Vector } from '../../lib/attention'
import { CASES } from './cases'
import { number, percent } from './format'
import { embed, FEATURES, HEAD_DIMS, HEADS, sentence, type Ending, type HeadId } from './toyModel'
import type { AttentionState } from './useAttention'

type Kind = 'query' | 'key' | 'value'

/** Everything needed to redo one calculation, detached from the page behind the panel. */
interface Setup {
  ending: Ending
  head: HeadId
  /** Whether later tokens are hidden. */
  causal?: boolean
}

const solve = ({ ending, head, causal = true }: Setup) => {
  const tokens = sentence(ending)
  const embeddings = tokens.map(embed)
  return { tokens, embeddings, ...attend(embeddings, HEADS[head].weights, { causal }) }
}

export function Cells({ values, kind }: { values: Vector; kind: Kind | 'plain' }) {
  return values.map((value, i) => (
    <td key={i} className={`cell ${kind} ${value === 0 ? 'zero' : ''}`}>
      {number(value)}
    </td>
  ))
}

export function sumText(terms: Vector): string {
  return terms
    .map((t, i) => (i === 0 ? number(t) : t < 0 ? ` − ${number(-t)}` : ` + ${number(t)}`))
    .join('')
}

/** Query times key, column by column. */
export function ScoreTable({ from, to, q, k }: { from: string; to: string; q: Vector; k: Vector }) {
  return (
    <div className="scroll">
      <table className="numbers sum">
        <thead>
          <tr>
            <th scope="col">feature</th>
            {HEAD_DIMS.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Query of “{from}”</th>
            <Cells values={q} kind="query" />
          </tr>
          <tr>
            <th scope="row">Key of “{to}”</th>
            <Cells values={k} kind="key" />
          </tr>
          <tr>
            <th scope="row">Multiplied</th>
            <Cells values={q.map((value, i) => value * (k[i] ?? 0))} kind="plain" />
          </tr>
        </tbody>
      </table>
    </div>
  )
}

/** From two vectors to one share of attention, with the way down to where they came from. */
function PairCalculation({ setup, from, to }: { setup: Setup; from: number; to: number }) {
  const { tokens, queries, keys, values, dots, scores, weights } = solve(setup)
  const [source, target] = [tokens[from] ?? '', tokens[to] ?? '']
  const q = queries[from] ?? []
  const k = keys[to] ?? []
  const total = dots[from]?.[to] ?? 0
  const row = scores[from] ?? []
  const share = weights[from]?.[to] ?? 0
  const powers = row.map(Math.exp)
  const sum = powers.reduce((a, b) => a + b, 0)
  const hidden = row[to] === -Infinity

  return (
    <>
      <DiagramFigure title="1. Score the pair" example={CASES.pairScore}>
        <ScoreTable from={source} to={target} q={q} k={k} />
        <p className="equation">
          {sumText(q.map((value, i) => value * (k[i] ?? 0)))} = {number(total)}, then ÷ √4 ={' '}
          <strong>{number(total / 2)}</strong>
        </p>
        <div className="row">
          <DrillButton topic={projectionTopic(setup, 'query', from)}>
            Where the query comes from
          </DrillButton>
          <DrillButton topic={projectionTopic(setup, 'key', to)}>
            Where the key comes from
          </DrillButton>
        </div>
      </DiagramFigure>
      {hidden ? (
        <DiagramFigure title="2. Apply the mask" example={CASES.pairMask}>
          <p>
            “{target}” comes after “{source}”, so this score is replaced by −∞. e to the power of −∞
            is 0, which gives a share of exactly 0%.
          </p>
        </DiagramFigure>
      ) : (
        <>
          <DiagramFigure title="2. Compare it with the other scores" example={CASES.pairShare}>
            <table className="bars">
              <thead>
                <tr>
                  <th scope="col">Token</th>
                  <th scope="col">Score</th>
                  <th scope="col">e to that power</th>
                </tr>
              </thead>
              <tbody>
                {row.map((score, i) =>
                  score === -Infinity ? null : (
                    <tr key={i}>
                      <th scope="row">{i === to ? <strong>{tokens[i]}</strong> : tokens[i]}</th>
                      <td>{number(score)}</td>
                      <td>
                        <span className="bar-track">
                          <span
                            className="bar"
                            style={{ width: `${((powers[i] ?? 0) / Math.max(...powers)) * 75}%` }}
                          />
                          {number(powers[i] ?? 0)}
                        </span>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
            <p className="equation">
              {number(powers[to] ?? 0)} ÷ {number(sum)} = <strong>{percent(share)}</strong>
            </p>
          </DiagramFigure>
          <DiagramFigure title="3. Take that share of the value" example={CASES.pairValue}>
            <div className="scroll">
              <table className="numbers sum">
                <tbody>
                  <tr>
                    <th scope="row">Value of “{target}”</th>
                    <Cells values={values[to] ?? []} kind="value" />
                  </tr>
                  <tr>
                    <th scope="row">× {percent(share)}</th>
                    <Cells values={(values[to] ?? []).map((v) => v * share)} kind="plain" />
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="row">
              <DrillButton topic={projectionTopic(setup, 'value', to)}>
                Where the value comes from
              </DrillButton>
            </div>
          </DiagramFigure>
        </>
      )}
    </>
  )
}

/** One token's embedding times one matrix, with every product written out. */
function ProjectionCalculation({
  setup,
  kind,
  index,
}: {
  setup: Setup
  kind: Kind
  index: number
}) {
  const { tokens, embeddings, queries, keys, values } = solve(setup)
  const x = embeddings[index] ?? []
  const matrix = HEADS[setup.head].weights[kind]
  const out = { query: queries, key: keys, value: values }[kind][index] ?? []

  return (
    <>
      <p>
        The input column is the embedding of “{tokens[index]}”. Each of its numbers multiplies its
        whole row of the matrix. Adding up a column gives one number of the {kind}.
      </p>
      <DiagramFigure title="The embedding meets the matrix" example={CASES.projectionSum}>
        <div className="scroll">
          <table className="numbers sum">
            <thead>
              <tr>
                <th scope="col">feature</th>
                <th scope="col">input</th>
                {HEAD_DIMS.map((name) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i} className={x[i] === 0 ? 'unused' : undefined}>
                  <th scope="row">{FEATURES[i]}</th>
                  <td className="cell plain">{number(x[i] ?? 0)}</td>
                  {row.map((w, j) => (
                    <td key={j} className="cell plain">
                      ×{number(w)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={2}>
                  Column sums
                </th>
                <Cells values={out} kind={kind} />
              </tr>
            </tfoot>
          </table>
        </div>
        <figcaption>
          W<sub>{kind.charAt(0).toUpperCase()}</sub> was set by hand here. In a real model, training
          adjusts it until the {kind === 'value' ? 'mixed values help' : 'scores help'} predict the
          next token.
        </figcaption>
      </DiagramFigure>
    </>
  )
}

/** The numbers a token enters with, as bars. */
export function embeddingTopic(ending: Ending, index: number) {
  const token = sentence(ending)[index] ?? ''
  const x = embed(token)
  return {
    title: `The embedding of “${token}”`,
    content: (
      <>
        <p>
          An embedding is a list of numbers that stands for the token. Here each number says how
          much one feature applies.
        </p>
        <DiagramFigure title="Six features, six numbers" example={CASES.embeddingBars}>
          <table className="bars">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Number</th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((feature, i) => (
                <tr key={feature}>
                  <th scope="row">{feature}</th>
                  <td>
                    <span className="bar-track">
                      <span className="bar" style={{ width: `${(x[i] ?? 0) * 75}%` }} />
                      {number(x[i] ?? 0)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <figcaption>
            These six features were chosen by hand to keep the example readable. Llama 3 8B uses
            4,096 learned numbers per token, and few of them have a meaning you could name.
          </figcaption>
        </DiagramFigure>
        <div className="row">
          {(['query', 'key', 'value'] as const).map((kind) => (
            <DrillButton
              key={kind}
              topic={projectionTopic({ ending, head: 'describes' }, kind, index)}
            >
              Turn it into a {kind}
            </DrillButton>
          ))}
        </div>
      </>
    ),
  }
}

export function projectionTopic(setup: Setup, kind: Kind, index: number) {
  const token = sentence(setup.ending)[index]
  return {
    title: `The ${kind} of “${token}”`,
    content: <ProjectionCalculation setup={setup} kind={kind} index={index} />,
  }
}

export function pairTopic(setup: Setup, from: number, to: number) {
  const tokens = sentence(setup.ending)
  return {
    title: `“${tokens[from]}” looks at “${tokens[to]}”`,
    content: <PairCalculation setup={setup} from={from} to={to} />,
  }
}

/** Opens the full calculation behind one weight. */
export function usePairDrill(
  state: AttentionState,
  options: { head?: HeadId; causal?: boolean } = {},
) {
  const open = useDrillDown()
  const setup: Setup = {
    ending: state.ending,
    head: options.head ?? state.head,
    causal: options.causal,
  }
  return (from: number, to: number) => open(pairTopic(setup, from, to))
}

/** A turning arrow per pair of numbers: the same position, at different speeds. */
export function SpeedsFigure() {
  const [position, setPosition] = useState(3)
  const speeds = [40, 13, 4, 1.3]
  return (
    <>
      <p>
        One arrow alone would repeat after a full circle, so position 0 and position 9 could look
        the same. A head therefore splits its numbers into pairs, and each pair turns at its own
        speed, like the hands of a clock. Together they give every position its own pattern.
      </p>
      <DiagramFigure title="Several pairs, several speeds" example={CASES.speeds}>
        <label className="slider">
          <span>
            Position <strong>{position}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(Number(e.currentTarget.value))}
          />
        </label>
        <div className="dials">
          {speeds.map((speed, i) => (
            <div key={speed}>
              <svg
                className="dial"
                viewBox="-105 -105 210 210"
                role="img"
                aria-label={`Pair ${i + 1} at ${Math.round((position * speed) % 360)} degrees`}
              >
                <circle r={90} />
                <g className="arrow query" style={{ transform: `rotate(${-position * speed}deg)` }}>
                  <path d="M0 0H80" />
                  <path className="tip" d="M90 0l-16 -7v14z" />
                </g>
              </svg>
              Pair {i + 1}, {speed}° per position
            </div>
          ))}
        </div>
        <figcaption>
          Speeds chosen for the drawing. A head of width 128 has 64 pairs, from about 57° per
          position down to a tiny fraction of a degree.
        </figcaption>
      </DiagramFigure>
    </>
  )
}

export function SpreadFigure() {
  return (
    <>
      <p>
        Take queries and keys whose entries are random with mean 0 and variance 1. Each product also
        has mean 0 and variance 1. Variances of independent terms add up, so a sum of d products has
        variance d, and its typical size is the square root of that.
      </p>
      <DiagramFigure title="Wider vectors, larger scores" example={CASES.spread}>
        <table className="bars">
          <thead>
            <tr>
              <th scope="col">Width d</th>
              <th scope="col">Variance</th>
              <th scope="col">Typical score, √d</th>
            </tr>
          </thead>
          <tbody>
            {[4, 16, 64, 256, 1024].map((d) => (
              <tr key={d}>
                <th scope="row">{d.toLocaleString('en')}</th>
                <td>{d.toLocaleString('en')}</td>
                <td>
                  <span className="bar-track">
                    <span className="bar" style={{ width: `${(Math.sqrt(d) / 32) * 80}%` }} />
                    {Math.sqrt(d)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption>
          At width 1,024, two scores can easily differ by 32. Softmax then gives the lower one a
          share of about e⁻³², which is zero for every practical purpose. Dividing by √d brings the
          typical score back to 1 at every width.
        </figcaption>
      </DiagramFigure>
    </>
  )
}

export function SoftmaxArithmetic({
  names,
  scores,
  temperature,
}: {
  names: readonly string[]
  scores: Vector
  temperature: number
}) {
  const powers = scores.map((s) => Math.exp(s / temperature))
  const total = powers.reduce((a, b) => a + b, 0)
  return (
    <DiagramFigure title="Softmax, column by column" example={CASES.softmaxArithmetic}>
      <div className="scroll">
        <table className="numbers sum">
          <thead>
            <tr>
              <th scope="col">token</th>
              <th scope="col">score</th>
              <th scope="col">÷ {number(temperature)}</th>
              <th scope="col">e to that power</th>
              <th scope="col">share</th>
            </tr>
          </thead>
          <tbody>
            {names.map((name, i) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td className="cell plain">{number(scores[i] ?? 0)}</td>
                <td className="cell plain">{number((scores[i] ?? 0) / temperature)}</td>
                <td className="cell plain">{(powers[i] ?? 0).toPrecision(3)}</td>
                <td className="cell plain">{percent((powers[i] ?? 0) / total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        Each share is its power divided by the total, {total.toPrecision(3)}. Adding the same amount
        to every score multiplies every power by the same factor, which cancels out.
      </figcaption>
    </DiagramFigure>
  )
}
