import { useState, type ReactNode } from 'react'
import type { Matrix } from '../../lib/attention'
import { isStrong, number } from './format'
import { FEATURES, HEAD_DIMS } from './toyModel'
import { LESSON_ID, SECTIONS, type SectionId } from './sections'
import type { AttentionState } from './useAttention'

interface Step {
  id: string
  name: string
  formula: ReactNode
  shape: string
  text: string
  section: SectionId
}

const STEPS: readonly Step[] = [
  { id: 'x', name: 'Embeddings', formula: 'X', shape: '9 × 6', text: 'One row per token, straight from the lookup table.', section: 'projections' },
  { id: 'q', name: 'Queries', formula: <>Q = X·W<sub>Q</sub></>, shape: '9 × 4', text: 'What each token is looking for.', section: 'projections' },
  { id: 'k', name: 'Keys', formula: <>K = X·W<sub>K</sub></>, shape: '9 × 4', text: 'How each token can be found.', section: 'projections' },
  { id: 'v', name: 'Values', formula: <>V = X·W<sub>V</sub></>, shape: '9 × 4', text: 'What each token passes on. Values skip the scoring and wait for the last step.', section: 'projections' },
  { id: 'dots', name: 'Scores', formula: 'Q·Kᵀ', shape: '9 × 9', text: 'Every query against every key.', section: 'scores' },
  { id: 'scaled', name: 'Scale', formula: 'Q·Kᵀ ÷ √4', shape: '9 × 9', text: 'Every score is halved here, because the head width is 4.', section: 'scaling' },
  { id: 'masked', name: 'Mask', formula: 'later tokens = −∞', shape: '9 × 9', text: 'Scores above the diagonal are removed.', section: 'mask' },
  { id: 'weights', name: 'Softmax', formula: 'softmax(each row)', shape: '9 × 9', text: 'Every row now adds up to 1.', section: 'softmax' },
  { id: 'out', name: 'Mix', formula: 'weights·V', shape: '9 × 4', text: 'Each row blends the values it is allowed to see.', section: 'mix' },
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
  const columns = width === tokens.length ? tokens : width === FEATURES.length ? FEATURES : HEAD_DIMS
  const largest = Math.max(1e-9, ...matrix.flat().filter(Number.isFinite).map(Math.abs))
  const section = SECTIONS.find((s) => s.id === step.section)

  return (
    <figure className="figure path">
      <h2>The whole computation, one step at a time</h2>
      <div className="scroll">
        <div className="path-flow">
          {/* Coordinates are percentages of the seven-by-three grid the buttons sit in. */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M7 50H21.4M7 50L21.4 16.7M7 50L21.4 83.3M21.4 16.7L35.7 33.3M21.4 50L35.7 33.3M35.7 33.3H92M21.4 83.3H92" />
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
      </div>
      <div className="path-detail">
        <div className="path-text" role="status">
          <h3>{step.name}</h3>
          <p className="equation">{step.formula}</p>
          <p className="shape">{step.shape} numbers</p>
          <p>{step.text}</p>
          {section && <a href={`#/${LESSON_ID}/${section.id}`}>Read “{section.title}”</a>}
          <div className="row">
            <button type="button" className="button quiet" disabled={index === 0} onClick={() => setIndex(index - 1)}>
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
          <table className="grid">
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
                        className={isStrong(Math.abs(value) / largest) ? 'strong' : undefined}
                        style={{ '--w': Math.abs(value) / largest }}
                      >
                        {number(value)}
                      </td>
                    ) : (
                      <td key={j} className="hidden-cell">
                        −∞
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
