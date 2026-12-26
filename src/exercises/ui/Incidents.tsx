import { view } from '../engine'
import type { Design, Exercise } from '../types'

interface Props {
  exercise: Exercise
  design: Design
  /** Incidents run so far. Their results follow every change to the design. */
  tried: readonly string[]
  onTry(ids: string[]): void
  onShow(part: string): void
}

export function Incidents({ exercise, design, tried, onTry, onShow }: Props) {
  const seen = view(design)
  const results = exercise.incidents.map((incident) => ({
    incident,
    result: tried.includes(incident.id) ? incident.run(seen) : null,
  }))
  const survived = results.filter(({ result }) => result?.ok).length

  return (
    <div className="incidents">
      <div className="row">
        <button
          type="button"
          className="button"
          onClick={() => onTry(exercise.incidents.map((incident) => incident.id))}
        >
          Run all of them
        </button>
        <p role="status">
          {tried.length > 0 && `Your design survives ${survived} of the ${tried.length} you ran.`}
        </p>
      </div>
      <ul>
        {results.map(({ incident, result }) => (
          <li key={incident.id} className={result ? (result.ok ? 'held' : 'failed') : undefined}>
            <div>
              <h3>{incident.title}</h3>
              <p>{incident.story}</p>
            </div>
            {result ? (
              <div className="outcome">
                <p>
                  <strong className={`design-verdict ${result.ok ? 'right' : 'wrong'}`}>
                    {result.ok ? 'Handled.' : 'It got through.'}
                  </strong>{' '}
                  {result.text}
                </p>
                {!result.ok && (
                  <details>
                    <summary>Hint</summary>
                    <p>{incident.hint}</p>
                  </details>
                )}
                <button type="button" className="chip" onClick={() => onShow(result.at)}>
                  Show “{exercise.parts.find((part) => part.id === result.at)?.name}” on the board
                </button>
              </div>
            ) : (
              <button type="button" className="button quiet" onClick={() => onTry([incident.id])}>
                Run it
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
