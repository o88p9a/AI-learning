import { useState, type ReactNode } from 'react'
import type { Matrix } from '../../lib/attention'
import { useDrillDown } from '../../components/drill/DrillDown'
import { pairTopic, projectionTopic } from './calculations'
import { isStrong, number } from './format'
import { FEATURES, HEAD_DIMS } from './toyModel'
import meta from './meta'
import type { AttentionState } from './useAttention'

interface Step {
  id: string
  name: string
  formula: ReactNode
  shape: string
  text: string
  section: string
}

const STEPS: readonly Step[] = [
  {
    id: 'x',
    name: 'Embeddings',
    formula: 'X',
    shape: '9 × 6',
    text: 'One row per token, straight from the lookup table.',
    section: 'projections',
  },
  {
    id: 'q',
    name: 'Queries',
    formula: (
      <>
        Q = X·W<sub>Q</sub>
      </>
    ),
    shape: '9 × 4',
    text: 'What each token is looking for.',
    section: 'projections',
  },
  {
    id: 'k',
    name: 'Keys',
    formula: (
      <>
        K = X·W<sub>K</sub>
      </>
    ),
    shape: '9 × 4',
    text: 'How each token can be found.',
    section: 'projections',
  },
  {
    id: 'v',
    name: 'Values',
    formula: (
      <>
        V = X·W<sub>V</sub>
      </>
    ),
    shape: '9 × 4',
    text: 'What each token passes on. Values skip the scoring and wait for the last step.',
    section: 'projections',
  },
  {
    id: 'dots',
    name: 'Scores',
    formula: 'Q·Kᵀ',
    shape: '9 × 9',
    text: 'Every query against every key.',
    section: 'scores',
  },
  {
    id: 'scaled',
    name: 'Scale',
    formula: 'Q·Kᵀ ÷ √4',
    shape: '9 × 9',
    text: 'Every score is halved here, because the head width is 4.',
    section: 'scaling',
  },
  {
    id: 'masked',
    name: 'Mask',
    formula: 'later tokens = −∞',
    shape: '9 × 9',
    text: 'Scores above the diagonal are removed.',
    section: 'mask',
  },
  {
    id: 'weights',
    name: 'Softmax',
    formula: 'softmax(each row)',
    shape: '9 × 9',
    text: 'Every row now adds up to 1.',
    section: 'softmax',
  },
  {
    id: 'out',
    name: 'Mix',
    formula: 'weights·V',
    shape: '9 × 4',
    text: 'Each row blends the values it is allowed to see.',
    section: 'mix',
  },
]

/** The whole computation as a clickable data-flow diagram over the live matrices. */
export function PathFigure({ state }: { state: AttentionState }) {
  const [index, setIndex] = useState(0)
  const { tokens, embeddings, result, focus } = state
  const step = STEPS[index] ?? STEPS[0]!
  const data: Record<string, Matrix> = {
    x: embeddings,
    q: result.queries,
    k: result.keys,
    v: result.values,
    dots: result.dots,
    scaled: result.dots.map((row) => row.map((d) => d / 2)),
    masked: result.scores,
    weights: result.weights,
    out: result.outputs,
  }
  const matrix = data[step.id] ?? []
  const width = matrix[0]?.length ?? 0
  const columns =
    width === tokens.length ? tokens : width === FEATURES.length ? FEATURES : HEAD_DIMS
  const largest = Math.max(1e-9, ...matrix.flat().filter(Number.isFinite).map(Math.abs))
  const openTopic = useDrillDown()
  const setup = { ending: state.ending, head: state.head }
  const openCell = (i: number, j: number) => {
    if (step.id === 'x') {
      openTopic({
        title: `The embedding of “${tokens[i]}”`,
        content: (
          <p>
            “{tokens[i]}” scores {number(embeddings[i]?.[j] ?? 0)} on “{FEATURES[j]}”. These six
            features were chosen by hand to keep the example readable. Llama 3 8B uses 4,096 learned
            numbers per token, and few of them have a meaning you could name.
          </p>
        ),
      })
    } else if (step.id === 'q' || step.id === 'k' || step.id === 'v') {
      const kind = ({ q: 'query', k: 'key', v: 'value' } as const)[step.id]
      openTopic(projectionTopic(setup, kind, i))
    } else {
      // An output is dominated by the token with the largest weight, so start there.
      const weights = result.weights[i] ?? []
      openTopic(pairTopic(setup, i, step.id === 'out' ? weights.indexOf(Math.max(...weights)) : j))
    }
  }
  const section = meta.sections.find((s) => s.id === step.section)

  return (
    <figure className="figure path">
      <h2>The whole computation, one step at a time</h2>
      <div className="path-flow">
        {/* Coordinates are percentages of the grid the buttons sit in, one drawing per layout. */}
        <svg
          className="path-wide"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M7 50H21.4M7 50L21.4 16.7M7 50L21.4 83.3M21.4 16.7L35.7 33.3M21.4 50L35.7 33.3M35.7 33.3H92M21.4 83.3H92" />
        </svg>
        <svg
          className="path-tall"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M50 7L16.7 21.4M50 7V21.4M50 7L83.3 21.4M16.7 21.4L33.3 35.7M50 21.4L33.3 35.7M33.3 35.7V92M83.3 21.4V92" />
        </svg>
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`path-${s.id}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="path-detail">
        <div className="path-text" role="status">
          <h3>{step.name}</h3>
          <p className="equation">{step.formula}</p>
          <p className="shape">{step.shape} numbers</p>
          <p>{step.text} Select a number to see where it comes from.</p>
          {section && <a href={`#/attention/${section.id}`}>Read “{section.title}”</a>}
          <div className="row">
            <button
              type="button"
              className="button quiet"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Back
            </button>
            <button
              type="button"
              className="button"
              disabled={index === STEPS.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              Next step
            </button>
          </div>
        </div>
        <div className="scroll">
          <p className="path-row">
            The row for “{tokens[focus]}”. Pick another word in the bar above to see its row.
          </p>
          <table className="grid path-grid">
            <thead>
              <tr>
                <th scope="col">token</th>
                {columns.map((name, i) => (
                  <th key={i} scope="col">
                    <span>{name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i} className={i === focus ? 'current' : undefined}>
                  <th scope="row">{tokens[i]}</th>
                  {row.map((value, j) =>
                    Number.isFinite(value) ? (
                      <td
                        key={j}
                        data-label={columns[j]}
                        className={isStrong(Math.abs(value) / largest) ? 'strong' : undefined}
                        style={{ '--w': Math.abs(value) / largest }}
                      >
                        <button
                          type="button"
                          className="cell-button"
                          tabIndex={i === focus ? 0 : -1}
                          aria-label={`${tokens[i]}, ${columns[j]}: ${number(value)}`}
                          onClick={() => openCell(i, j)}
                        >
                          {number(value)}
                        </button>
                      </td>
                    ) : (
                      <td key={j} data-label={columns[j]} className="hidden-cell">
                        <button
                          type="button"
                          className="cell-button"
                          tabIndex={i === focus ? 0 : -1}
                          aria-label={`${tokens[i]}, ${columns[j]}: hidden`}
                          onClick={() => openCell(i, j)}
                        >
                          −∞
                        </button>
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </figure>
  )
}
