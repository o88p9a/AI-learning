import { useState } from 'react'

export interface CodeSample {
  language: string
  code: string
}

/** Enough highlighting for short samples: comments, strings, keywords and numbers. */
const TOKENS =
  /(\/\*[\s\S]*?\*\/|\/\/.*|#.*|"""[\s\S]*?""")|('[^'\n]*'|"[^"\n]*")|\b(import|from|export|function|return|const|let|for|if|in|of|class|private|constructor|new|type|interface|def|this|self|as)\b|\b(\d+(?:\.\d+)?)\b/g
/** Longer samples start folded, and folding must hide enough to be worth a click. */
const FOLDED_LINES = 16
const WORTH_FOLDING = FOLDED_LINES + 6
const KINDS = ['comment', 'string', 'keyword', 'number']

function highlight(code: string) {
  const parts = []
  let end = 0
  for (const match of code.matchAll(TOKENS)) {
    const kind = KINDS[match.slice(1).findIndex((group) => group !== undefined)]
    parts.push(code.slice(end, match.index))
    parts.push(
      <span key={match.index} className={`code-${kind}`}>
        {match[0]}
      </span>,
    )
    end = match.index + match[0].length
  }
  parts.push(code.slice(end))
  return parts
}

export function CodeExample({ title, samples }: { title: string; samples: readonly CodeSample[] }) {
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState('')
  const [unfolded, setUnfolded] = useState(false)
  const sample = samples[index]
  if (!sample) return null
  const code = sample.code.trim()
  const lines = code.split('\n').length
  const folds = lines > WORTH_FOLDING

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sample.code)
      setMessage('Copied')
    } catch {
      setMessage('Copying is blocked here. Select the code instead.')
    }
  }

  return (
    <section className="code" aria-label={title}>
      <div className="code-bar">
        <h3>{title}</h3>
        <div className="choice" role="group" aria-label="Language">
          {samples.map(({ language }, i) => (
            <button
              key={language}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i)
                setMessage('')
              }}
            >
              {language}
            </button>
          ))}
        </div>
        <button type="button" className="chip" onClick={copy}>
          Copy
        </button>
        <span role="status">{message}</span>
      </div>
      <pre className={folds && !unfolded ? 'folded' : undefined}>
        <code>{highlight(code)}</code>
      </pre>
      {folds && (
        <button
          type="button"
          className="code-fold"
          aria-expanded={unfolded}
          onClick={() => setUnfolded(!unfolded)}
        >
          {unfolded ? 'Show less' : `Show all ${lines} lines`}
        </button>
      )}
    </section>
  )
}
