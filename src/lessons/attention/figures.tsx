import { CASES } from './cases'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { Fragment, useMemo, useState } from 'react'
import {
  attend,
  kvCacheBytes,
  randomDots,
  softmax,
  type Matrix,
  type Vector,
} from '../../lib/attention'
import { DrillButton, useDrillDown } from '../../components/drill/DrillDown'
import { BLOCK_TOPICS } from './blockTopics'
import {
  Cells,
  projectionTopic,
  ScoreTable,
  SpreadFigure,
  sumText,
  usePairDrill,
} from './calculations'
import { CacheBreakdown, LLAMA } from './cacheTopics'
import { bytes, isStrong, number, percent } from './format'
import { Choice, ENDINGS } from './Sentence'
import { embed, FEATURES, HEAD_DIMS, HEADS, sentence, type HeadId } from './toyModel'
import type { AttentionState } from './useAttention'

type Kind = 'query' | 'key' | 'value'

/* 1. Projections */

export function ProjectionFigure({ state }: { state: AttentionState }) {
  const { tokens, focus, embeddings, head, result } = state
  const x = embeddings[focus] ?? []
  const { weights } = HEADS[head]
  const parts: { kind: Kind; name: string; matrix: Matrix; out: Vector; says: string }[] = [
    {
      kind: 'query',
      name: 'Query',
      matrix: weights.query,
      out: result.queries[focus] ?? [],
      says: 'what I look for',
    },
    {
      kind: 'key',
      name: 'Key',
      matrix: weights.key,
      out: result.keys[focus] ?? [],
      says: 'how I can be found',
    },
    {
      kind: 'value',
      name: 'Value',
      matrix: weights.value,
      out: result.values[focus] ?? [],
      says: 'what I hand over',
    },
  ]

  return (
    <DiagramFigure title="One embedding, three roles" example={CASES.projections}>
      <div className="scroll">
        <table className="numbers">
          <caption>Embedding of “{tokens[focus]}”</caption>
          <thead>
            <tr>
              {FEATURES.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <Cells values={x} kind="plain" />
            </tr>
          </tbody>
        </table>
      </div>
      <div className="projections">
        {parts.map(({ kind, name, matrix, out, says }) => (
          <div key={name}>
            <h3>
              <span className={`swatch ${kind}`} />
              {name}: {says}
            </h3>
            <table className="numbers small">
              <caption>
                W<sub>{name[0]}</sub>, one row per embedding number
              </caption>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={i} className={x[i] === 0 ? 'unused' : undefined}>
                    <Cells values={row} kind="plain" />
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <Cells values={out} kind={kind} />
                </tr>
              </tfoot>
            </table>
            <DrillButton topic={projectionTopic({ ending: state.ending, head }, kind, focus)}>
              Show the arithmetic
            </DrillButton>
          </div>
        ))}
      </div>
      <figcaption>
        The coloured row is the embedding multiplied by the matrix above it. Matrix rows that meet a
        zero in the embedding are faded, because they add nothing.
      </figcaption>
    </DiagramFigure>
  )
}

/* 2. Scores */

export function ScoreFigure({ state }: { state: AttentionState }) {
  const { tokens, focus, source, setSource, result } = state
  const q = result.queries[focus] ?? []
  const k = result.keys[source] ?? []
  const products = q.map((value, i) => value * (k[i] ?? 0))
  const total = result.dots[focus]?.[source] ?? 0
  const openPair = usePairDrill(state)

  return (
    <DiagramFigure title="Compare two tokens" example={CASES.scores}>
      <div className="row" role="group" aria-label="Choose a token to compare with">
        <span>Compare “{tokens[focus]}” with</span>
        {tokens.slice(0, focus + 1).map((token, i) => (
          <button
            key={i}
            type="button"
            className="chip"
            aria-pressed={i === source}
            onClick={() => setSource(i)}
          >
            {token}
          </button>
        ))}
      </div>
      <ScoreTable from={tokens[focus] ?? ''} to={tokens[source] ?? ''} q={q} k={k} />
      <p className="equation">
        {sumText(products)} = {number(total)}, then ÷ √4 = <strong>{number(total / 2)}</strong>
      </p>
      <div className="row">
        <button type="button" className="chip drillable" onClick={() => openPair(focus, source)}>
          Follow it to the attention weight
        </button>
      </div>
      <figcaption>
        The four numbers have names only because this model was built by hand. In a trained model
        the dimensions are learned and rarely mean one nameable thing.
      </figcaption>
    </DiagramFigure>
  )
}

/* 3. Softmax */

export function SoftmaxFigure({ state }: { state: AttentionState }) {
  const { tokens, focus, result } = state
  const openPair = usePairDrill(state)
  return (
    <DiagramFigure title="From scores to shares" example={CASES.softmax}>
      <table className="bars">
        <caption>How “{tokens[focus]}” divides its attention</caption>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Score</th>
            <th scope="col">Weight</th>
          </tr>
        </thead>
        <tbody>
          {tokens.slice(0, focus + 1).map((token, i) => {
            const weight = result.weights[focus]?.[i] ?? 0
            return (
              <tr key={i}>
                <th scope="row">
                  <button type="button" className="row-button" onClick={() => openPair(focus, i)}>
                    {token}
                  </button>
                </th>
                <td>{number(result.scores[focus]?.[i] ?? 0)}</td>
                <td>
                  <span className="bar-track">
                    <span className="bar" style={{ width: `${weight * 82}%` }} />
                    {percent(weight)}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <figcaption>Select a token to see how its weight is calculated.</figcaption>
    </DiagramFigure>
  )
}

const WIDTHS = [4, 16, 64, 256, 1024]
const SAMPLE_KEYS = 8
const SAMPLE_QUERIES = 40

/** Mean of the sorted softmax weights over many random queries. */
function averageShares(width: number, scale: number): number[] {
  const totals = Array.from({ length: SAMPLE_KEYS }, () => 0)
  for (let seed = 1; seed <= SAMPLE_QUERIES; seed++) {
    softmax(randomDots(width, SAMPLE_KEYS, seed).map((d) => d / scale))
      .sort((a, b) => b - a)
      .forEach((share, i) => (totals[i] = (totals[i] ?? 0) + share / SAMPLE_QUERIES))
  }
  return totals
}

export function ScalingFigure() {
  const [step, setStep] = useState(2)
  const width = WIDTHS[step] ?? 64
  const panels = useMemo(
    () => [
      { title: 'Raw dot products', shares: averageShares(width, 1) },
      { title: 'Divided by √d', shares: averageShares(width, Math.sqrt(width)) },
    ],
    [width],
  )

  return (
    <DiagramFigure title="What happens without the division" example={CASES.scaling}>
      <label className="slider">
        <span>
          Head width d: <strong>{width.toLocaleString('en')}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={WIDTHS.length - 1}
          value={step}
          aria-valuetext={`${width}`}
          onChange={(event) => setStep(Number(event.currentTarget.value))}
        />
      </label>
      <div className="panels">
        {panels.map(({ title, shares }) => (
          <div key={title}>
            <h3>{title}</h3>
            <div
              className="columns"
              role="img"
              aria-label={`Average softmax weights, largest first: ${shares.map(percent).join(', ')}`}
            >
              {shares.map((share, i) => (
                <span
                  key={i}
                  className="column-slot"
                  title={`Key ranked ${i + 1}: ${percent(share)}`}
                >
                  {i === 0 && <span>{percent(share)}</span>}
                  <span className="column" style={{ height: `${share * 120}px` }} />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <figcaption>
        Simulated: {SAMPLE_QUERIES} random queries, each against {SAMPLE_KEYS} random keys. Columns
        are the average weights, largest first.
      </figcaption>
      <div className="row">
        <DrillButton topic={{ title: 'Why scores grow with √d', content: <SpreadFigure /> }}>
          Why scores grow with √d
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 4. Mask */

export function MaskFigure({ state }: { state: AttentionState }) {
  const { tokens, focus, setFocus, ending, setEnding, embeddings, head } = state
  const [causal, setCausal] = useState(true)
  const openPair = usePairDrill(state, { causal })
  const { weights } = HEADS[head]
  const { weights: grid, outputs } = attend(embeddings, weights, { causal })

  const other = sentence(ending === 'overloaded' ? 'malformed' : 'overloaded')
  const otherOutputs = attend(other.map(embed), weights, { causal }).outputs
  const changed = outputs.map((row, i) =>
    row.some((value, j) => Math.abs(value - (otherOutputs[i]?.[j] ?? 0)) > 1e-9),
  )

  return (
    <DiagramFigure title="Who may look at whom" example={CASES.mask}>
      <div className="row">
        <label className="check">
          <input
            type="checkbox"
            checked={causal}
            onChange={(event) => setCausal(event.currentTarget.checked)}
          />
          Causal mask
        </label>
        <Choice legend="Last word" options={ENDINGS} value={ending} onChange={setEnding} />
      </div>
      <div className="scroll">
        <table className="grid">
          <caption>
            Each row is one token’s attention, in percent. Select a cell to see its calculation.
          </caption>
          <thead>
            <tr>
              <th scope="col">token</th>
              {tokens.map((token, i) => (
                <th key={i} scope="col">
                  <span>{token}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tokens.map((token, i) => (
              <tr key={i} className={i === focus ? 'current' : undefined}>
                <th scope="row">
                  <button type="button" aria-pressed={i === focus} onClick={() => setFocus(i)}>
                    {token}
                    {changed[i] && <span className="changed" title="Depends on the last word" />}
                    {changed[i] && (
                      <span className="visually-hidden"> (depends on the last word)</span>
                    )}
                  </button>
                </th>
                {grid[i]?.map((weight, j) =>
                  causal && j > i ? (
                    <td key={j} className="hidden-cell">
                      <button
                        type="button"
                        className="cell-button"
                        tabIndex={i === focus ? 0 : -1}
                        aria-label={`${token} to ${tokens[j]}: hidden`}
                        onClick={() => openPair(i, j)}
                      />
                    </td>
                  ) : (
                    <td
                      key={j}
                      className={isStrong(weight) ? 'strong' : undefined}
                      style={{ '--w': weight }}
                      title={`${token} to ${tokens[j]}: ${percent(weight)}`}
                    >
                      <button
                        type="button"
                        className="cell-button"
                        tabIndex={i === focus ? 0 : -1}
                        aria-label={`${token} to ${tokens[j]}: ${percent(weight)}`}
                        onClick={() => openPair(i, j)}
                      >
                        {Math.round(weight * 100)}
                      </button>
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="equation" role="status">
        Changing the last word changes the output of{' '}
        <strong>
          {changed.filter(Boolean).length} of {tokens.length}
        </strong>{' '}
        rows. <span className="changed" aria-hidden="true" /> marks them.
      </p>
    </DiagramFigure>
  )
}

/* 5. Mix */

export function MixFigure({ state }: { state: AttentionState }) {
  const { tokens, focus, result } = state
  const row = result.weights[focus] ?? []
  const output = result.outputs[focus] ?? []

  const openPair = usePairDrill(state)

  return (
    <DiagramFigure title="Blend the values" example={CASES.mix}>
      <div className="scroll">
        <table className="numbers sum">
          <caption>
            Weight times value, for each token “{tokens[focus]}” can see. Select one for the full
            calculation.
          </caption>
          <thead>
            <tr>
              <th scope="col">token</th>
              <th scope="col">weight</th>
              {HEAD_DIMS.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tokens.slice(0, focus + 1).map((token, i) => (
              <tr key={i}>
                <th scope="row">
                  <button type="button" className="row-button" onClick={() => openPair(focus, i)}>
                    {token}
                  </button>
                </th>
                <td className="cell weight">{percent(row[i] ?? 0)}</td>
                <Cells
                  values={(result.values[i] ?? []).map((v) => v * (row[i] ?? 0))}
                  kind="plain"
                />
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>
                Output for “{tokens[focus]}”
              </th>
              <Cells values={output} kind="value" />
            </tr>
          </tfoot>
        </table>
      </div>
    </DiagramFigure>
  )
}

/* 6. Heads */

export function HeadsFigure({ state }: { state: AttentionState }) {
  const { tokens, focus, head, setHead, embeddings } = state
  const rows = useMemo(
    () =>
      (Object.keys(HEADS) as HeadId[]).map((id) => ({
        id,
        weights: attend(embeddings, HEADS[id].weights).weights,
      })),
    [embeddings],
  )

  return (
    <DiagramFigure title="Two heads, two questions" example={CASES.heads}>
      {rows.map(({ id, weights }) => (
        <div key={id} className="head-row">
          <div>
            <h3>{HEADS[id].name}</h3>
            <p>{HEADS[id].summary}</p>
          </div>
          <HeadStrip state={state} id={id} row={weights[focus] ?? []} />
          <button
            type="button"
            className="chip"
            aria-pressed={id === head}
            onClick={() => setHead(id)}
          >
            {id === head ? 'Used in every figure' : 'Use in every figure'}
          </button>
        </div>
      ))}
      <figcaption>
        Both rows start from “{tokens[focus]}” and use the same embeddings. Select a word to see its
        calculation in that head. Only the query matrix differs here. In a real model every head has
        its own three matrices.
      </figcaption>
    </DiagramFigure>
  )
}

function HeadStrip({ state, id, row }: { state: AttentionState; id: HeadId; row: Vector }) {
  const openPair = usePairDrill(state, { head: id })
  const { tokens, focus } = state
  return (
    <div className="strip">
      {tokens.map((token, i) => {
        const weight = row[i] ?? 0
        return (
          <button
            key={i}
            type="button"
            className={`token ${isStrong(weight) ? 'strong' : ''} ${i > focus ? 'future' : ''}`}
            style={{ '--w': weight }}
            title={`${token}: ${percent(weight)}`}
            onClick={() => openPair(focus, i)}
          >
            {token}
          </button>
        )
      })}
    </div>
  )
}

/* 7. Block */

const PARTS = [
  {
    id: 'embed',
    name: 'Token embedding',
    shape: 'token ids → n × 4,096',
    text: 'A lookup table. Each token id selects one learned row of 4,096 numbers. No token knows about any other yet.',
  },
  {
    id: 'attention',
    name: 'Attention',
    shape: 'n × 4,096 → n × 4,096',
    text: 'The only step where positions exchange information. 32 query heads of width 128 run in parallel, their outputs are joined, and one more matrix projects the result back to 4,096 so it can be added to the stream.',
    block: true,
  },
  {
    id: 'mlp',
    name: 'Feed-forward network',
    shape: 'n × 4,096 → n × 14,336 → n × 4,096',
    text: 'Processes each position separately. It works on what attention just gathered, and holds most of the model’s parameters.',
    block: true,
  },
  {
    id: 'unembed',
    name: 'Next-token scores',
    shape: 'n × 4,096 → n × 128,256',
    text: 'Scores every token in the vocabulary, at every position. Softmax turns the last position’s scores into probabilities, and the sampler picks one. Then the loop runs again with that token appended.',
  },
] as const

export function BlockFigure() {
  const [selected, setSelected] = useState<(typeof PARTS)[number]['id']>('attention')
  const openTopic = useDrillDown()
  const part = PARTS.find((p) => p.id === selected) ?? PARTS[1]
  const button = (p: (typeof PARTS)[number]) => (
    <button
      type="button"
      className="drillable"
      aria-pressed={p.id === selected}
      onClick={() => {
        setSelected(p.id)
        openTopic({ title: p.name, content: BLOCK_TOPICS[p.id] })
      }}
    >
      {p.name}
    </button>
  )

  return (
    <DiagramFigure title="From token to next token" example={CASES.block} className="block-figure">
      <div className="stack">
        {button(PARTS[0])}
        <div className="layer">
          <span className="layer-label">One layer, repeated 32 times</span>
          {PARTS.filter((p) => 'block' in p).map((p) => (
            <Fragment key={p.id}>
              <div className="branch">{button(p)}</div>
              <span className="plus" role="img" aria-label="added back to the stream">
                +
              </span>
            </Fragment>
          ))}
        </div>
        {button(PARTS[3])}
      </div>
      <div className="part" role="status">
        <h3>{part.name}</h3>
        <p className="shape">{part.shape}</p>
        <p>{part.text}</p>
      </div>
      <figcaption>
        Sizes are those of Llama 3 8B, with n tokens of input. Normalisation, which comes before
        each part of the layer and before the final scores, is left out of the drawing.
      </figcaption>
    </DiagramFigure>
  )
}

/* 8. KV cache */

const CONTEXTS = [1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072]
const VARIANTS = [
  { kvHeads: 32, name: 'One per query head (multi-head)' },
  { kvHeads: 8, name: 'One per 4 query heads (grouped-query)' },
  { kvHeads: 1, name: 'One for all heads (multi-query)' },
]

export function CacheFigure() {
  const [step, setStep] = useState(3)
  const [sessions, setSessions] = useState(1)
  const context = CONTEXTS[step] ?? 8192
  const sizes = VARIANTS.map((v) => ({
    ...v,
    size: kvCacheBytes({ ...LLAMA, kvHeads: v.kvHeads }, context) * sessions,
  }))
  const largest = sizes[0]?.size ?? 1

  return (
    <DiagramFigure title="How much memory the cache takes" example={CASES.cacheMemory}>
      <div className="panels">
        <label className="slider">
          <span>
            Context: <strong>{context.toLocaleString('en')} tokens</strong>
          </span>
          <input
            type="range"
            min={0}
            max={CONTEXTS.length - 1}
            value={step}
            aria-valuetext={`${context} tokens`}
            onChange={(event) => setStep(Number(event.currentTarget.value))}
          />
        </label>
        <label className="slider">
          <span>
            Conversations at once: <strong>{sessions}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={64}
            value={sessions}
            onChange={(event) => setSessions(Number(event.currentTarget.value))}
          />
        </label>
      </div>
      <h3>Cache size, by how many key/value heads are kept</h3>
      <dl className="sizes">
        {sizes.map(({ kvHeads, name, size }) => (
          <div key={kvHeads}>
            <dt>
              <DrillButton
                className="row-button"
                topic={{
                  title: name,
                  content: (
                    <CacheBreakdown kvHeads={kvHeads} context={context} sessions={sessions} />
                  ),
                }}
              >
                {name}
              </DrillButton>
            </dt>
            <dd>
              <span className="bar-track">
                <span className="bar" style={{ width: `${(size / largest) * 72}%` }} />
                {bytes(size)}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption>
        2 (key and value) × 32 layers × KV heads × 128 numbers × 2 bytes × tokens. These are the
        dimensions of Llama 3 8B, which uses the grouped-query option with 8 KV heads and was
        released with an 8,192-token limit. Longer contexts show how the cost would grow.
      </figcaption>
    </DiagramFigure>
  )
}
