import { useId, type ReactNode } from 'react'
import { useDrillDown } from '../../components/drill/DrillDown'
import { Choice } from '../attention/Sentence'
import { cosine } from './examples/vectorSearch'
import { tokenize } from './examples/bm25'
import { HANDBOOK, passage, QUESTIONS, type Question } from './engine/handbook'
import { CONCEPTS, embed, keywordIndex, keywordSearch, passageVectors, vectorSearch, type Ranked } from './engine/search'
import './rag.css'

export { Choice }

export type SearchKind = 'keyword' | 'vector' | 'hybrid'

export const KIND_NAME: Record<SearchKind, string> = {
  keyword: 'Keyword search',
  vector: 'Vector search',
  hybrid: 'Both combined',
}

/** 1234567 becomes "1.2M". */
export const compact = (value: number): string =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

export function Slider({
  label,
  value,
  shown = String(value),
  onChange,
  ...range
}: {
  label: string
  value: number
  /** The value as the reader should see it. */
  shown?: string
  min: number
  max: number
  step?: number
  onChange(value: number): void
}) {
  return (
    <label className="slider">
      <span>
        {label}: <b>{shown}</b>
      </span>
      <input
        type="range"
        value={value}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        {...range}
      />
    </label>
  )
}

export function QuestionPicker({
  value,
  onChange,
  only,
}: {
  value: Question
  onChange(question: Question): void
  only?: readonly string[]
}) {
  const id = useId()
  return (
    <label className="question-picker" htmlFor={id}>
      <span>Question</span>
      <select
        id={id}
        value={value.id}
        onChange={(event) => {
          const next = QUESTIONS.find((q) => q.id === event.currentTarget.value)
          if (next) onChange(next)
        }}
      >
        {QUESTIONS.filter((q) => !only || only.includes(q.id)).map((q) => (
          <option key={q.id} value={q.id}>
            {q.text}
          </option>
        ))}
      </select>
    </label>
  )
}

export function PassageText({ id }: { id: string }) {
  const { title, text } = passage(id)
  return (
    <p>
      <b>{title}.</b> {text}
    </p>
  )
}

/** Search results as bars. Each one opens to show the passage and how its score came about. */
export function HitList({
  kind,
  query,
  hits,
  relevant,
  max = 5,
  empty = 'No results.',
}: {
  kind: SearchKind
  query: string
  hits: readonly Ranked[]
  /** Ids that answer the question, to mark them. */
  relevant?: readonly string[]
  max?: number
  empty?: string
}) {
  const openTopic = useDrillDown()
  const top = hits[0]?.score ?? 1
  if (hits.length === 0) return <p className="note-inline">{empty}</p>
  return (
    <ol className={`hits ${kind}`}>
      {hits.slice(0, max).map((hit) => (
        <li key={hit.id}>
          <button
            type="button"
            onClick={() =>
              openTopic({
                title: passage(hit.id).title,
                content: <HitDetail kind={kind} query={query} id={hit.id} />,
              })
            }
          >
            <span className="hit-name">
              <span className="drillable">{passage(hit.id).title}</span>
              {relevant?.includes(hit.id) && <span className="right-mark">answers it</span>}
            </span>
            <span className="hit-score">{hit.score.toFixed(hit.score < 0.1 ? 4 : 2)}</span>
            <span className="hit-track">
              <span className="hit-bar" style={{ width: `${(hit.score / top) * 100}%` }} />
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

const rankIn = (hits: readonly Ranked[], id: string) => hits.findIndex((hit) => hit.id === id) + 1

/** Why one passage got its score for one question. */
export function HitDetail({ kind, query, id }: { kind: SearchKind; query: string; id: string }) {
  const keywordRank = rankIn(keywordSearch(query), id)
  const vectorRank = rankIn(vectorSearch(query), id)
  return (
    <>
      <div className="figure">
        <PassageText id={id} />
        <p className="note-inline">Question: {query}</p>
      </div>
      {kind === 'hybrid' && (
        <div className="figure">
          <h3>How the combined score is made</h3>
          <p>
            Only the position in each list counts. A passage at position <i>r</i> gets 1 ÷ (60 +{' '}
            <i>r</i>) from that list, and the results are added.
          </p>
          <ul className="rag-list">
            <li>
              Keyword search: {keywordRank ? `position ${keywordRank}, worth ${(1 / (60 + keywordRank)).toFixed(4)}` : 'not found, worth 0'}
            </li>
            <li>
              Vector search: {vectorRank ? `position ${vectorRank}, worth ${(1 / (60 + vectorRank)).toFixed(4)}` : 'not found, worth 0'}
            </li>
          </ul>
        </div>
      )}
      {kind !== 'vector' && (
        <div className="figure keyword">
          <h3>Keyword score</h3>
          <KeywordExplain query={query} id={id} />
          <p>
            Each word of the question that occurs in the passage earns points. Words found in few
            passages earn more.
          </p>
        </div>
      )}
      {kind !== 'keyword' && (
        <div className="figure vector">
          <h3>Vector score</h3>
          <VectorExplain query={query} id={id} />
          <p>
            Both texts are turned into numbers. Multiply them pair by pair and add up the results. The
            nine concepts were set by hand for this page. A real model learns about 1,000 numbers that
            have no names.
          </p>
        </div>
      )}
    </>
  )
}

const position = (id: string) => HANDBOOK.findIndex((entry) => entry.id === id)

/** Where a keyword score comes from, word by word. */
export function KeywordExplain({ query, id }: { query: string; id: string }) {
  const words = [...new Set(tokenize(query))]
  return (
    <div className="scroll">
      <table className="numbers small">
        <thead>
          <tr>
            <th scope="col">Word</th>
            <th scope="col">Passages with it</th>
            <th scope="col">Rarity</th>
            <th scope="col">Points here</th>
          </tr>
        </thead>
        <tbody>
          {words.map((word) => {
            const points = keywordIndex.wordScore(word, position(id))
            return (
              <tr key={word} className={points === 0 ? 'unused' : undefined}>
                <th scope="row">{word}</th>
                <td className="cell">{keywordIndex.postings.get(word)?.size ?? 0}</td>
                <td className="cell">{keywordIndex.idf(word).toFixed(2)}</td>
                <td className="cell">{points.toFixed(2)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Where a vector score comes from, number by number. */
export function VectorExplain({ query, id }: { query: string; id: string }) {
  const q = embed(query)
  const p = passageVectors[position(id)] ?? []
  const shown = CONCEPTS.map((name, i) => ({ name, q: q[i] ?? 0, p: p[i] ?? 0 })).filter(
    (row) => row.q > 0.005 || row.p > 0.005,
  )
  return (
    <div className="scroll">
      <table className="numbers small">
        <thead>
          <tr>
            <th scope="col">Concept</th>
            <th scope="col">Question</th>
            <th scope="col">Passage</th>
            <th scope="col">Product</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => (
            <tr key={row.name} className={row.q * row.p < 0.005 ? 'unused' : undefined}>
              <th scope="row">{row.name}</th>
              <td className="cell">{row.q.toFixed(2)}</td>
              <td className="cell">{row.p.toFixed(2)}</td>
              <td className="cell">{(row.q * row.p).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>
              Added up: the similarity
            </th>
            <td className="cell">{cosine(q, [...p]).toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

/** Labelled horizontal bars with a common scale. */
export function BarRows({
  rows,
  max,
  unit = '',
}: {
  rows: readonly { label: string; value: number; shown?: string; strong?: boolean }[]
  max?: number
  unit?: string
}) {
  const top = max ?? Math.max(...rows.map((row) => row.value))
  return (
    <dl className="bar-rows">
      {rows.map((row) => (
        <div key={row.label} className={row.strong ? 'strong-row' : undefined}>
          <dt>{row.label}</dt>
          <dd>
            <span className="hit-track">
              <span className="hit-bar" style={{ width: `${Math.max(0.5, (row.value / top) * 100)}%` }} />
            </span>
            <span>{row.shown ?? `${row.value}${unit}`}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** A link to the study or document behind a claim. */
export function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="source" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
