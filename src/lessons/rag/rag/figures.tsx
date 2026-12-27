import { CASES as PIPELINE } from '../cases'
import { CASES } from './cases'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { useState } from 'react'
import { DrillButton } from '../../../components/drill/DrillDown'
import { FlowDiagram, type FlowNode } from '../../../components/FlowDiagram'
import { INDEX_STEPS, inside, QUERY_STEPS } from '../pipelineTopics'
import { buildPrompt } from '../examples/prompt'
import { passage, QUESTIONS, type Question } from '../engine/handbook'
import { hybridSearch } from '../engine/search'
import { BarRows, Choice, compact, HitList, PassageText, QuestionPicker, Slider } from '../parts'

/* Opening */

const DEMO: Record<string, { alone: string; withSources: string; from: string | null }> = {
  money: {
    alone: 'You can usually request a refund within 14 days by contacting support.',
    withSources: 'If you bought an annual plan, return it within 30 days of purchase for a full refund. Monthly plans are not refunded.',
    from: 'refund',
  },
  kept: {
    alone: 'Exports are typically available for 30 days.',
    withSources: 'Each export is deleted after seven days.',
    from: 'export',
  },
  phone: {
    alone: 'You can call our support line at the number on the Contact page.',
    withSources: 'The help pages do not list a phone number.',
    from: null,
  },
}

export function OpenBook() {
  const [question, setQuestion] = useState(QUESTIONS[0]!)
  const [mode, setMode] = useState<'alone' | 'sources'>('alone')
  const demo = DEMO[question.id]!
  const open = mode === 'sources'
  return (
    <DiagramFigure title="Closed book, open book" heading="h2" example={CASES.openBook} className="open-book">
      <QuestionPicker value={question} onChange={setQuestion} only={Object.keys(DEMO)} />
      <Choice
        legend="The model gets"
        options={[
          { value: 'alone', label: 'Only the question' },
          { value: 'sources', label: 'The question and what search found' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <div className="book-panels" role="status">
        <div>
          <h2>What the model reads</h2>
          <p className="asked">{question.text}</p>
          {open &&
            (demo.from ? (
              <div className="found">
                <PassageText id={demo.from} />
                <DrillButton
                  topic={{
                    title: 'How search found this passage',
                    content: (
                      <>
                        <p>Every help page gets a score for the question. These are the best ones. Open one to see its score taken apart.</p>
                        <div className="figure">
                          <HitList kind="hybrid" query={question.text} hits={hybridSearch(question.text)} relevant={question.relevant} />
                        </div>
                      </>
                    ),
                  }}
                >
                  Why this passage?
                </DrillButton>
              </div>
            ) : (
              <p className="found">Search found nothing about this.</p>
            ))}
        </div>
        <div>
          <h2>What it answers</h2>
          <p className="rag-answer">{open ? demo.withSources : demo.alone}</p>
          <p className="rag-verdict">
            {open
              ? demo.from
                ? 'Right, and you can check it against the passage.'
                : 'Right to decline. An empty result is information too.'
              : 'Sounds right, but it is made up. The model has never seen this company’s help pages.'}
          </p>
        </div>
      </div>
      <p className="hero-note">The answers were written by hand to show typical behaviour.</p>
    </DiagramFigure>
  )
}

/* 1. What a model can know */

const FACTS = [
  { id: 'capital', text: 'The capital of Portugal', knows: true, why: 'Public, stable and repeated in many documents, so training stored it well.' },
  { id: 'policy', text: 'Your company’s refund policy', knows: false, why: 'Private text was never in the training data.' },
  { id: 'http', text: 'What HTTP status 404 means', knows: true, why: 'Millions of pages explain it the same way.' },
  { id: 'today', text: 'Whether the service is down now', knows: false, why: 'It happened after training ended. This needs live data, from a search or a tool.' },
  { id: 'release', text: 'An API that changed last week', knows: false, why: 'Worse than unknown: the model remembers the old version and states it with confidence.' },
  { id: 'rare', text: 'A detail from one obscure manual', knows: false, why: 'Even if the manual was in the training data, a fact seen once is rarely stored reliably.' },
] as const

export function KnowledgeFigure() {
  const [guesses, setGuesses] = useState<Record<string, boolean>>({})
  const answered = FACTS.filter((fact) => fact.id in guesses)
  const right = answered.filter((fact) => guesses[fact.id] === fact.knows).length
  return (
    <DiagramFigure title="Can the model answer this from memory?" example={CASES.fromMemory}>
      <ul className="fact-list">
        {FACTS.map((fact) => {
          const guess = guesses[fact.id]
          return (
            <li key={fact.id}>
              <b>{fact.text}</b>
              {guess === undefined ? (
                <div className="row">
                  {[true, false].map((value) => (
                    <button
                      key={String(value)}
                      type="button"
                      className="chip"
                      aria-label={`${fact.text}: ${value ? 'yes, from memory' : 'no, look it up'}`}
                      onClick={() => setGuesses({ ...guesses, [fact.id]: value })}
                    >
                      {value ? 'Yes, from memory' : 'No, look it up'}
                    </button>
                  ))}
                </div>
              ) : (
                <p role="status">
                  <strong className={guess === fact.knows ? 'rag-good' : 'rag-bad'}>
                    {guess === fact.knows ? 'Right.' : 'Not quite.'}
                  </strong>{' '}
                  {fact.knows ? 'It can answer from memory. ' : 'It has to be looked up. '}
                  {fact.why}
                </p>
              )}
            </li>
          )
        })}
      </ul>
      <figcaption>
        {answered.length < FACTS.length
          ? 'Decide for each one, then read why.'
          : `You got ${right} of ${FACTS.length}. Private, recent and rare facts are the ones to look up.`}
      </figcaption>
      <div className="row">
        <DrillButton topic={{ title: 'Why it does not say “I don’t know”', content: <WhyItGuesses /> }}>Why does it guess?</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function WhyItGuesses() {
  return (
    <>
      <FlowDiagram
        title="How a made-up answer comes about"
        example={CASES.madeUp}
        steps={[
          { id: 'train', label: 'Training', detail: <p>The model learns which words tend to follow which. Facts that appear often are stored on the way. Facts that appear once mostly are not.</p> },
          { id: 'ask', label: 'Your question', detail: <p>“How do I get my money back?” resembles thousands of refund pages in the training data.</p> },
          { id: 'predict', label: 'Likely next words', detail: <p>The model continues with what such pages usually say, for example “within 14 days”. No step checks whether this is true for you.</p> },
          { id: 'sound', label: 'A fluent answer', detail: <p>Wording and tone are the same for a stored fact and a guess, so you cannot tell them apart by reading.</p> },
        ]}
      />
      <p>
        Training can teach a model to decline more often, but not reliably. Giving it the right text
        removes the need to guess.
      </p>
    </>
  )
}

/* 2. The three steps */

export function IdeaFigure() {
  const [question, setQuestion] = useState<Question>(QUESTIONS[0]!)
  const hits = hybridSearch(question.text)
  const used = hits.slice(0, 2).map((hit) => passage(hit.id))
  const steps: FlowNode[] = [
    {
      id: 'question',
      label: 'Question',
      detail: <p>“{question.text}” arrives as plain text. Nothing else is known yet.</p>,
      more: inside('question'),
    },
    {
      id: 'retrieve',
      label: 'Retrieve',
      more: inside('search'),
      detail: (
        <>
          <p>Search the help pages and keep the best matches. Open one to read it.</p>
          <HitList kind="hybrid" query={question.text} hits={hits} relevant={question.relevant} max={3} empty="No passage matches this question." />
        </>
      ),
    },
    {
      id: 'augment',
      label: 'Augment',
      more: inside('prompt'),
      detail: (
        <>
          <p>Write a prompt that holds the instructions, the passages and the question.</p>
          <pre className="prompt-text">{buildPrompt(question.text, used)}</pre>
        </>
      ),
    },
    {
      id: 'generate',
      label: 'Generate',
      more: inside('answer'),
      detail: (
        <p>
          The model reads the prompt and writes the answer. It is the same model as before, with
          nothing retrained. Only its input changed.
        </p>
      ),
    },
  ]
  return (
    <div className="rag-stacked">
      <QuestionPicker value={question} onChange={setQuestion} />
      <FlowDiagram
        key={question.id}
        title="One question, start to finish"
        example={CASES.startToFinish}
        steps={steps}
        caption="The search is real and runs in your browser, over ten short help pages of a made-up company."
      />
    </div>
  )
}

/* 3. The two pipelines */

export function PipelinesFigure() {
  return (
    <>
      <FlowDiagram title="Ahead of time: build the index" example={PIPELINE.index} steps={INDEX_STEPS} caption="Runs when a document is added, changed or deleted. It can take minutes." />
      <FlowDiagram title="For every question: use the index" example={PIPELINE.query} steps={QUERY_STEPS} caption="Runs while someone waits. Everything before the answer usually has to fit in under a second." />
    </>
  )
}

/* 4. Choosing */

export function ChooseFigure() {
  const [power, setPower] = useState(6)
  const [changes, setChanges] = useState(false)
  const [perUser, setPerUser] = useState(false)
  const [style, setStyle] = useState(false)
  const tokens = Math.round(10 ** power / 1000) * 1000
  const small = tokens <= 200_000
  const prompt = Math.min(tokens, 8_000)

  const advice = !small || perUser
    ? {
        name: 'Use RAG',
        why: perUser
          ? 'Search can filter by user, so each person only ever gets passages they may read. One shared prompt cannot do that.'
          : 'The documents are too large to send with every question, so send only the passages that matter.',
      }
    : {
        name: 'Put everything in the prompt',
        why: `It fits, so there is no search that can miss.${changes ? ' Each edit makes the cached prompt stale, which is still simpler than keeping an index in step.' : ' Prompt caching makes the repeated part cheap.'}`,
      }

  return (
    <DiagramFigure title="Describe your case" example={CASES.describeCase}>
      <Slider label="Size of the documents" shown={`${compact(tokens)} tokens, about ${compact(Math.max(1, tokens / 400))} pages`} value={power} min={4} max={9} step={0.1} onChange={setPower} />
      <div className="rag-stacked">
        <label className="check"><input type="checkbox" checked={changes} onChange={() => setChanges(!changes)} />They change every day</label>
        <label className="check"><input type="checkbox" checked={perUser} onChange={() => setPerUser(!perUser)} />People may read different parts</label>
        <label className="check"><input type="checkbox" checked={style} onChange={() => setStyle(!style)} />Answers also need a fixed style or format</label>
      </div>
      <div className="advice" role="status">
        <h4>{advice.name}</h4>
        <p>{advice.why}</p>
        {style && (
          <p>
            For the style, start with instructions and a few examples in the prompt. Fine-tune only if
            that is not enough. It teaches behaviour well and facts badly.
          </p>
        )}
        <DrillButton topic={{ title: 'The three options compared', content: <Options /> }}>
          Compare all three
        </DrillButton>
      </div>
      <h4>Tokens the model reads per question</h4>
      <BarRows
        rows={[
          { label: 'Everything', value: tokens, shown: compact(tokens) },
          { label: 'RAG, 20 passages of 400', value: prompt, shown: compact(prompt), strong: true },
        ]}
      />
      <figcaption>
        The switch at 200,000 tokens is a rule of thumb, not a hard limit. Test both when you are close
        to it.
      </figcaption>
    </DiagramFigure>
  )
}

/* 5. Two ways to fail */

export function ChainFigure() {
  const [found, setFound] = useState(80)
  const [used, setUsed] = useState(90)
  const correct = Math.round((found * used) / 100)
  const [open, setOpen] = useState<'right' | 'missed' | 'misread'>('missed')
  const parts = {
    right: { count: correct, name: 'Right', text: 'Search found the passage and the model used it correctly.' },
    missed: { count: 100 - found, name: 'Search missed it', text: 'The passage never reached the model. A better prompt or a larger model cannot fix this. Better chunks or better search can.' },
    misread: { count: found - correct, name: 'Model got it wrong', text: 'The passage was in the prompt, but the answer ignored or distorted it. Look at the prompt, the amount of noise around the passage, and the model.' },
  }
  const kinds = Object.keys(parts) as (keyof typeof parts)[]
  return (
    <DiagramFigure title="100 questions" example={CASES.hundredQuestions}>
      <Slider label="Search finds the right passage" shown={`${found}%`} value={found} min={0} max={100} onChange={setFound} />
      <Slider label="The model uses it correctly" shown={`${used}%`} value={used} min={0} max={100} onChange={setUsed} />
      <div className="rag-dots" aria-hidden="true">
        {kinds.flatMap((kind) =>
          Array.from({ length: parts[kind].count }, (_, i) => (
            <span key={`${kind}${i}`} className={`rag-dot ${kind} ${kind === open ? 'current' : ''}`} />
          )),
        )}
      </div>
      <div className="row">
        {kinds.map((kind) => (
          <button key={kind} type="button" className="chip" aria-pressed={kind === open} onClick={() => setOpen(kind)}>
            <span className={`rag-dot ${kind}`} /> {parts[kind].name}: {parts[kind].count}
          </button>
        ))}
      </div>
      <p role="status">{parts[open].text}</p>
      <div className="row">
        <DrillButton topic={{ title: 'Which half failed?', content: <WhichHalf /> }}>
          How to tell which half failed
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}


function WhichHalf() {
  return (
    <>
      <p>Take a wrong answer from your logs and walk through these checks in order.</p>
      <FlowDiagram
        title="From a wrong answer to its cause"
        example={CASES.whichHalf}
        steps={[
          { id: 'exists', label: 'Is it in the documents?', detail: <p>If not, no search can find it. Add the document, or make the assistant say that it does not know.</p> },
          { id: 'indexed', label: 'Is it in the index?', detail: <p>Look for the passage directly. If it is missing or garbled, extraction, chunking or syncing lost it.</p> },
          { id: 'retrieved', label: 'Did search return it?', detail: <p>Check the first 100 candidates. If it is missing, the words and the meaning of the question both failed to match. Fix search.</p> },
          { id: 'prompted', label: 'Did it reach the prompt?', detail: <p>It may have been found at position 40 and cut off at 10. That is a job for the reranker.</p> },
          { id: 'used', label: 'Did the model use it?', detail: <p>Only now look at the prompt and the model. Check for contradicting passages and unclear instructions first.</p> },
        ]}
      />
      <p>
        This needs logs that record which passages went into each prompt. The{' '}
        <a href="#/rag-production/diagnose">last RAG lesson</a> has cases to practise on.
      </p>
    </>
  )
}

function Options() {
  const rows = [
    ['Knowledge can change', 'Immediately', 'After re-indexing', 'After training again'],
    ['Can cite a source', 'Yes', 'Yes', 'No'],
    ['Different access per user', 'Needs a separate prompt', 'Yes, by filtering', 'No'],
    ['Cost per question', 'Grows with all documents', 'Grows with the passages used', 'Lowest input, but training costs'],
    ['Typical failure', 'Overlooks a detail in a long input', 'Search misses the passage', 'Invents facts in the right style'],
  ]
  return (
    <div className="figure">
      <div className="scroll">
        <table className="rag-compare">
          <thead>
            <tr>
              <th scope="col">Question to ask</th>
              <th scope="col">Everything in the prompt</th>
              <th scope="col">RAG</th>
              <th scope="col">Fine-tuning</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...cells]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {cells.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        They combine. A common setup is RAG for facts, a short prompt for behaviour, and a fine-tuned
        small model only where volume makes the saving worthwhile.
      </p>
    </div>
  )
}
