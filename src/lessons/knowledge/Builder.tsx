import { useState } from 'react'
import { useDrillDown } from '../../components/drill/DrillDown'
import { CASES } from './cases'
import { build, outcome, search, terms, type Entry, type Hit, type StepId } from './engine/build'
import { QUESTIONS, type Question } from './engine/corpus'
import { OUTCOMES, STEPS, type BuildStep } from './steps'
import { Bars, Figure, LessonLink } from './ui'

/** The passage, with the words of the question that were found in it. */
export function Marked({ text, words }: { text: string; words: readonly string[] }) {
  return (
    <p className="llm-paper kb-text">
      {text
        .split(/([\p{L}\p{N}]+)/u)
        .map((part, i) =>
          terms(part).some((term) => words.includes(term)) ? <mark key={i}>{part}</mark> : part,
        )}
    </p>
  )
}

function QuestionDetail({ question, hits }: { question: Question; hits: readonly Hit[] }) {
  const result = OUTCOMES[outcome(question, hits)]
  const top = hits[0]
  const fix = STEPS.find((step) => {
    const now = outcome(question, search(build(new Set([step.id])), question.text))
    return now === 'right' && outcome(question, search(build(new Set()), question.text)) !== 'right'
  })
  return (
    <>
      <p>
        <strong className={result.good ? 'good-text' : 'bad-text'}>{result.name}.</strong>{' '}
        {result.text}
      </p>
      {top && (
        <Figure title={`First result: ${top.entry.doc.title} (${top.entry.doc.place})`} example={CASES.firstResult}>
          <Marked text={top.entry.text} words={top.matched} />
          <p className="llm-soft">Marked words occur in the question.</p>
        </Figure>
      )}
      {hits.length > 0 && (
        <Figure
          title="The ranking"
          example={CASES.ranking}
          caption="Keyword scores (BM25). Rare words count more, and long pages count a little less."
        >
          <Bars
            label="Search scores"
            rows={hits.slice(0, 4).map((hit) => ({
              label: hit.entry.doc.title,
              size: hit.score / hits[0]!.score,
              shown: hit.score.toFixed(1),
            }))}
          />
        </Figure>
      )}
      {!result.good && fix && (
        <div className="llm-result">
          <p>
            <b>What fixes it: {fix.name.toLowerCase()}.</b> {fix.why}
          </p>
        </div>
      )}
    </>
  )
}

function StepDetail({ step }: { step: BuildStep }) {
  const before = build(new Set())
  const after = build(new Set([step.id]))
  const find = (entries: readonly Entry[], id: string) =>
    entries.find((entry) => entry.doc.id === id)
  const ids = [...new Set([...before, ...after].map((entry) => entry.doc.id))]
  const changes = ids.flatMap((id) => {
    const old = find(before, id)
    const now = find(after, id)
    const doc = (now ?? old)?.doc
    return !doc || old?.text === now?.text ? [] : [{ doc, old, now }]
  })
  return (
    <>
      <p>{step.why}</p>
      <Figure title={`What it changes: ${changes.length} of ${ids.length} pages`} example={CASES.stepEffect}>
        <ul className="cards kb-cards">
          {changes.slice(0, 4).map(({ doc, old, now }) => (
            <li key={doc.id} className="card-row">
              <b>
                {doc.title} <span className="llm-soft">({doc.place})</span>
              </b>
              {old && (
                <p className="kb-before">
                  <span>{now ? 'Before' : 'Removed'}</span> {old.text}
                </p>
              )}
              {now && (
                <p className="kb-after">
                  <span>{old ? 'After' : 'Added'}</span> {now.text}
                </p>
              )}
            </li>
          ))}
        </ul>
        {changes.length > 4 && (
          <p className="llm-soft">And {changes.length - 4} more in the same way.</p>
        )}
      </Figure>
      <p>
        <LessonLink id={step.lesson} section={step.section}>
          {step.link}
        </LessonLink>
      </p>
    </>
  )
}

/** A real, very small knowledge base. Each step changes what the search finds. */
export function Builder() {
  const [done, setDone] = useState<ReadonlySet<StepId>>(new Set())
  const openTopic = useDrillDown()
  const entries = build(done)
  const results = QUESTIONS.map((question) => {
    const hits = search(entries, question.text)
    return { question, hits, result: outcome(question, hits) }
  })
  const right = results.filter(({ result }) => result === 'right').length
  const toggle = (id: StepId) => {
    const next = new Set(done)
    if (!next.delete(id)) next.add(id)
    setDone(next)
  }

  return (
    <Figure
      title="Build it step by step"
      example={CASES.build}
      caption="A real keyword search over 12 made-up pages of a file-sharing company. The reader is a customer."
    >
      <div className="kb-builder">
        <div>
          <h4>Steps</h4>
          <ul className="kb-steps">
            {STEPS.map((step) => (
              <li key={step.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={done.has(step.id)}
                    onChange={() => toggle(step.id)}
                  />
                  <b>{step.name}</b>
                  <span className="llm-soft">{step.short}</span>
                </label>
                <button
                  type="button"
                  className="chip drillable"
                  aria-label={`${step.name}: see what it changes`}
                  onClick={() =>
                    openTopic({ title: step.name, content: <StepDetail step={step} /> })
                  }
                >
                  See
                </button>
              </li>
            ))}
          </ul>
          <div className="row">
            <button
              type="button"
              className="button"
              disabled={done.size === STEPS.length}
              onClick={() => setDone(new Set(STEPS.map(({ id }) => id)))}
            >
              Do them all
            </button>
            <button
              type="button"
              className="button quiet"
              disabled={done.size === 0}
              onClick={() => setDone(new Set())}
            >
              Start over
            </button>
          </div>
        </div>
        <div>
          <h4 role="status">
            {right} of {QUESTIONS.length} questions right
          </h4>
          <ul className="kb-answers">
            {results.map(({ question, hits, result }) => (
              <li key={question.id}>
                <button
                  type="button"
                  onClick={() =>
                    openTopic({
                      title: question.text,
                      content: <QuestionDetail question={question} hits={hits} />,
                    })
                  }
                >
                  <b className="drillable">{question.text}</b>
                  <span className="llm-soft">
                    {hits[0] ? hits[0].entry.doc.title : 'No page found'}
                  </span>
                  <span className={`kb-badge ${OUTCOMES[result].good ? 'good' : 'bad'}`}>
                    {OUTCOMES[result].name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Figure>
  )
}
