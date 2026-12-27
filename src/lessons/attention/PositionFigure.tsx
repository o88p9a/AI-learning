import { useState } from 'react'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { DrillButton } from '../../components/drill/DrillDown'
import { SpeedsFigure } from './calculations'
import { CASES } from './cases'
import { number } from './format'

const SLOTS = 8
const TURN = 30
const RADIUS = 90

function Arrow({ degrees, kind }: { degrees: number; kind: 'query' | 'key' }) {
  return (
    <g className={`arrow ${kind}`} style={{ transform: `rotate(${-degrees}deg)` }}>
      <path d={`M0 0H${RADIUS - 10}`} />
      <path className="tip" d={`M${RADIUS} 0l-16 -7v14z`} />
    </g>
  )
}

/** One rotary pair: content sets where an arrow starts, position turns it. */
export function PositionFigure() {
  const [query, setQuery] = useState(5)
  const [key, setKey] = useState(4)
  const distance = query - key
  const score = Math.cos((distance * TURN * Math.PI) / 180)
  const move = (by: number) => {
    setQuery(query + by)
    setKey(key + by)
  }

  return (
    <DiagramFigure title="Position turns the arrows" example={CASES.position}>
      <div className="dial-layout">
        <svg
          className="dial"
          viewBox="-105 -105 210 210"
          role="img"
          aria-label={`Query arrow and key arrow, ${Math.abs(distance * TURN)} degrees apart`}
        >
          <circle r={RADIUS} />
          <Arrow degrees={key * TURN} kind="key" />
          <Arrow degrees={query * TURN} kind="query" />
        </svg>
        <div className="dial-controls">
          <label className="slider">
            <span>
              <span className="swatch query" />
              Query at position <strong>{query}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={SLOTS}
              value={query}
              onChange={(e) => setQuery(Number(e.currentTarget.value))}
            />
          </label>
          <label className="slider">
            <span>
              <span className="swatch key" />
              Key at position <strong>{key}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={SLOTS}
              value={key}
              onChange={(e) => setKey(Number(e.currentTarget.value))}
            />
          </label>
          <div className="row">
            <button
              type="button"
              className="chip"
              disabled={Math.min(query, key) === 0}
              onClick={() => move(-1)}
            >
              Move both back
            </button>
            <button
              type="button"
              className="chip"
              disabled={Math.max(query, key) === SLOTS}
              onClick={() => move(1)}
            >
              Move both forward
            </button>
          </div>
          <p className="equation" role="status">
            Distance {number(distance)}, score <strong>{number(score)}</strong>
          </p>
        </div>
      </div>
      <figcaption>
        Both arrows have length 1 and would point the same way without positions. Each position
        turns an arrow by {TURN}°. A real head has many such pairs turning at different speeds, so
        that far-apart positions are not confused when one pair completes a circle.
      </figcaption>
      <div className="row">
        <DrillButton topic={{ title: 'Many pairs, many speeds', content: <SpeedsFigure /> }}>
          See several pairs turn together
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}
