import { CASES } from './cases'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { useEffect, useState } from 'react'
import { useDrillDown } from '../../components/drill/DrillDown'
import { CacheEntry } from './cacheTopics'
import { sentence } from './toyModel'

const TOKENS = sentence('overloaded')
const PROMPT = 5
/** Step 0 reads the prompt. Each later step reads the token written before it. */
const LAST_STEP = TOKENS.length - PROMPT - 1

/** Tokens whose keys and values are computed at a step. */
const computed = (step: number, cached: boolean) => (cached && step > 0 ? 1 : PROMPT + step)

export function DecodeFigure() {
  const openTopic = useDrillDown()
  const [step, setStep] = useState(0)
  const [cached, setCached] = useState(true)
  const [playing, setPlaying] = useState(false)
  const done = step === LAST_STEP
  const read = PROMPT + step

  useEffect(() => {
    if (!playing || done) return
    const timer = setTimeout(() => setStep(step + 1), 1100)
    return () => clearTimeout(timer)
  }, [playing, step, done])

  const total = Array.from({ length: step + 1 }, (_, i) => computed(i, cached)).reduce(
    (a, b) => a + b,
    0,
  )
  const fresh = computed(step, cached)

  return (
    <DiagramFigure title="Watch the cache fill up" example={CASES.watchCache}>
      <label className="check">
        <input
          type="checkbox"
          checked={cached}
          onChange={(e) => setCached(e.currentTarget.checked)}
        />
        KV cache
      </label>
      <ol className="decode">
        {TOKENS.slice(0, read + 1).map((token, i) => {
          const written = i === read
          const isFresh = !written && i >= read - fresh
          return (
            <li key={i} className={written ? 'written' : isFresh ? 'fresh' : 'stored'}>
              {written ? (
                <>
                  <span>{token}</span>
                  <span className="kv">new</span>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    openTopic({
                      title: `What is stored for “${token}”`,
                      content: <CacheEntry index={i} />,
                    })
                  }
                >
                  <span>{token}</span>
                  <span className="kv">K V</span>
                </button>
              )}
            </li>
          )
        })}
      </ol>
      <ul className="legend">
        <li className="fresh">computed in this step</li>
        <li className="stored">read from the cache</li>
        <li className="written">token just predicted</li>
      </ul>
      <p className="shape">Select a token to see what the cache holds for it.</p>
      <p role="status">
        {step === 0
          ? 'Prefill: the model reads the whole prompt'
          : `Step ${step}: the model reads “${TOKENS[read - 1]}”`}{' '}
        and predicts “{TOKENS[read]}”. It computed keys and values for <strong>{fresh}</strong>{' '}
        {fresh === 1 ? 'token' : 'tokens'} in this step, <strong>{total}</strong> so far.
      </p>
      <div className="row">
        <button type="button" className="button" disabled={done} onClick={() => setStep(step + 1)}>
          Generate next token
        </button>
        <button
          type="button"
          className="button quiet"
          disabled={done}
          onClick={() => setPlaying(!playing)}
        >
          {playing && !done ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="button quiet"
          disabled={step === 0}
          onClick={() => {
            setStep(0)
            setPlaying(false)
          }}
        >
          Start again
        </button>
      </div>
    </DiagramFigure>
  )
}
