import { useState, type ReactNode } from 'react'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { DrillButton, useDrillDown } from '../../../components/drill/DrillDown'
import { FlowDiagram, type FlowNode } from '../../../components/FlowDiagram'
import { ndcgAt, precisionAt, recallAt, reciprocalRank } from '../examples/metrics'
import { Choice } from '../parts'
import { inside } from '../pipelineTopics'
import { CASES as REAL } from './cases'
import { LANES, OUTAGES } from './system'

/* Opening: the whole system */

export function SystemMap() {
  const [down, setDown] = useState('none')
  const outage = OUTAGES.find((o) => o.id === down)
  return (
    <DiagramFigure title="The whole system" heading="h2" example={REAL.hero} className="open-book">
      <label className="question-picker">
        <span>What if this fails?</span>
        <select value={down} onChange={(event) => setDown(event.currentTarget.value)}>
          <option value="none">Everything works</option>
          {OUTAGES.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </label>
      <div className="rag-lanes">
        {LANES.map((lane) => (
          <section key={lane.name}>
            <h2>{lane.name}</h2>
            <ol className={lane.flow ? 'rag-lane flowing' : 'rag-lane'}>
              {lane.parts.map((part) => (
                <li key={part.id}>
                  <DrillButton
                    className={`lane-part ${down === part.id ? 'down' : outage?.affects.includes(part.id) ? 'affected' : ''}`}
                    topic={{ title: part.name, content: part.detail }}
                  >
                    {part.name}
                  </DrillButton>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <div className="outage" role="status">
        {outage ? (
          <>
            <p><b>What users notice.</b> {outage.effect}</p>
            <p><b>What to build.</b> {outage.plan}</p>
          </>
        ) : (
          <p>Click any part to look inside, or make one fail to see what depends on it.</p>
        )}
      </div>
    </DiagramFigure>
  )
}

/* 1. Retrieval metrics */

const EXISTING = 3

export function MetricsFigure() {
  const [marked, setMarked] = useState<readonly number[]>([2, 5])
  const [k, setK] = useState(5)
  const ranking = Array.from({ length: 10 }, (_, i) => `p${i}`)
  // Whatever is not marked in the list exists but was not found.
  const relevant = new Set([
    ...marked.map((i) => `p${i}`),
    ...Array.from({ length: EXISTING - marked.length }, (_, i) => `missing${i}`),
  ])
  const toggle = (i: number) =>
    setMarked(marked.includes(i) ? marked.filter((x) => x !== i) : marked.length < EXISTING ? [...marked, i] : marked)
  const metrics = [
    { name: `Recall at ${k}`, value: recallAt(k, ranking, relevant), asks: 'How much of what is needed was found?', more: <p>Found among the first {k}, divided by all {EXISTING} that exist. It is the most important number for the first search stage: what is not found cannot be used.</p> },
    { name: `Precision at ${k}`, value: precisionAt(k, ranking, relevant), asks: 'How much of what was found is needed?', more: <p>Found among the first {k}, divided by {k}. Low precision means noise in the prompt. With only {EXISTING} relevant passages, it cannot exceed {(Math.min(k, EXISTING) / k).toFixed(2)} at {k}, so compare it only at the same cut-off.</p> },
    { name: 'Reciprocal rank', value: reciprocalRank(ranking, relevant), asks: 'How high is the first right one?', more: <p>1 divided by the position of the first relevant passage. Averaged over all questions, it is called MRR. Useful when one passage is enough to answer.</p> },
    { name: `nDCG at ${k}`, value: ndcgAt(k, ranking, relevant), asks: 'How good is the order overall?', more: <p>Each hit earns points, fewer the further down it is: 1 at position 1, 0.63 at position 2, 0.5 at position 3. The total is divided by the best possible total. Use it to compare rerankers.</p> },
  ]
  return (
    <DiagramFigure title="Mark the passages that are relevant" example={REAL.metrics}>
      <ol className="mark-list">
        {ranking.map((id, i) => (
          <li key={id} className={i < k ? 'counted' : ''}>
            <button type="button" aria-pressed={marked.includes(i)} aria-label={`Position ${i + 1}`} onClick={() => toggle(i)}>{i + 1}</button>
          </li>
        ))}
      </ol>
      <p role="status">
        {EXISTING} relevant passages exist.{' '}
        {marked.length === EXISTING ? 'All are in the list. Unmark one to move it.' : `${EXISTING - marked.length} did not make the top 10.`}
      </p>
      <Choice legend="Count the first" options={[{ value: '3', label: '3' }, { value: '5', label: '5' }, { value: '10', label: '10' }]} value={String(k)} onChange={(value) => setK(Number(value))} />
      <ul className="metric-grid">
        {metrics.map((metric) => (
          <li key={metric.name}>
            <b className="metric-value">{metric.value.toFixed(2)}</b>
            <DrillButton topic={{ title: metric.name, content: <><p>{metric.asks}</p>{metric.more}</> }}>{metric.name}</DrillButton>
            <span className="note-inline">{metric.asks}</span>
          </li>
        ))}
      </ul>
      <div className="row">
        <DrillButton topic={{ title: 'Building a test set', content: <TestSet /> }}>Where do the questions come from?</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function TestSet() {
  return (
    <>
      <FlowDiagram
        title="A first test set in an afternoon"
        example={REAL.testSet}
        steps={[
          { id: 'collect', label: 'Collect 50 questions', detail: <p>From search logs, support tickets and colleagues. Real wording matters, with typos and fragments.</p> },
          { id: 'mark', label: 'Mark the right passages', detail: <p>For each question, someone who knows the subject notes which passages answer it. Mark passages in the source document, not chunk ids, or the labels break when you change the chunk size.</p> },
          { id: 'add', label: 'Add hard cases', detail: <p>Questions without an answer, questions that need two documents, rare names, and questions from users with few permissions.</p> },
          { id: 'freeze', label: 'Keep a part aside', detail: <p>Tune on one part and confirm on the other. Otherwise you get good at the test and not at the job.</p> },
          { id: 'grow', label: 'Add every failure', detail: <p>Each bad answer from production becomes a new test question.</p> },
        ]}
      />
      <p>
        A model can write questions for your passages, which helps when you have no logs yet. They tend
        to reuse the words of the passage, so they are easier than real ones. Treat the scores as too
        good.
      </p>
      <p>
        With 50 questions, one question is worth 2 points. A change from 80% to 84% is two questions and
        may be chance.
      </p>
    </>
  )
}

/* 2. Judging answers */

const MEASURES = {
  context: { name: 'Context relevance', asks: 'Are the passages about the question?', fix: 'Search is at fault: chunks, embeddings, fusion or reranking.' },
  faithful: { name: 'Faithfulness', asks: 'Does the answer follow from the passages?', fix: 'The model added something. Look at the rules in the prompt and at the noise in the passages.' },
  answer: { name: 'Answer relevance', asks: 'Does the answer address the question?', fix: 'The answer is beside the point. Look at how the question was rewritten and at the instructions.' },
} as const
type Measure = keyof typeof MEASURES

const TRIADS: readonly { question: string; passage: string; answer: string; fails: Measure; why: string }[] = [
  { question: 'Are monthly plans refunded?', passage: 'Monthly plans are not refunded.', answer: 'Monthly plans are refunded within 30 days.', fails: 'faithful', why: 'The passage was right, and the answer contradicts it.' },
  { question: 'How large can a file be on Team?', passage: 'SSO is part of the Business plan.', answer: 'The sources do not say.', fails: 'context', why: 'The model behaved well. Search gave it the wrong page.' },
  { question: 'How do I cancel?', passage: 'Cancel a plan in Settings, under Billing. The workspace stays open until the paid period ends.', answer: 'Your workspace stays open until the end of the paid period.', fails: 'answer', why: 'True and supported by the passage, but the user asked how.' },
]

export function JudgeFigure() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<Measure | null>(null)
  const item = TRIADS[index]!
  return (
    <DiagramFigure title="Which measure is low here?" example={REAL.judge}>
      <dl className="triad">
        <div><dt>Question</dt><dd>{item.question}</dd></div>
        <div><dt>Passage found</dt><dd>{item.passage}</dd></div>
        <div><dt>Answer</dt><dd>{item.answer}</dd></div>
      </dl>
      <ul className="options">
        {(Object.keys(MEASURES) as Measure[]).map((id) => (
          <li key={id}>
            <button type="button" className={`option ${picked === null ? '' : id === item.fails ? 'right' : id === picked ? 'wrong' : ''}`} aria-disabled={picked !== null} onClick={() => picked === null && setPicked(id)}>
              <span><b>{MEASURES[id].name}.</b> {MEASURES[id].asks}</span>
            </button>
          </li>
        ))}
      </ul>
      {picked && (
        <div className="rag-stacked" role="status">
          <p><strong className={picked === item.fails ? 'rag-good' : 'rag-bad'}>{picked === item.fails ? 'Right.' : 'Not quite.'}</strong> {item.why}</p>
          <p>{MEASURES[item.fails].fix}</p>
        </div>
      )}
      <div className="row">
        <button type="button" className="button" disabled={picked === null} onClick={() => { setIndex((index + 1) % TRIADS.length); setPicked(null) }}>
          Next case
        </button>
        <DrillButton topic={{ title: 'How a model grades answers', content: <Grading /> }}>How is this measured?</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function Grading() {
  return (
    <>
      <FlowDiagram
        title="Measuring faithfulness"
        example={REAL.grading}
        steps={[
          { id: 'split', label: 'Split into claims', detail: <p>A model breaks the answer into short statements: “Annual plans can be returned.” “The limit is 30 days.”</p> },
          { id: 'check', label: 'Check each claim', detail: <p>For each statement, a model decides whether the passages support it, yes or no.</p> },
          { id: 'divide', label: 'Divide', detail: <p>Supported claims divided by all claims. Three of four gives 0.75.</p> },
        ]}
        caption={<>This is how the <a href="https://arxiv.org/abs/2309.15217" target="_blank" rel="noreferrer">Ragas paper</a> defines it.</>}
      />
      <p>
        A grading model makes mistakes too. Grade 50 answers by hand first and compare. If you and the
        model disagree often, improve its instructions before you trust its scores.
      </p>
      <p>Ask for yes or no on small claims. A single mark from 1 to 10 for the whole answer varies from run to run and explains nothing.</p>
    </>
  )
}

/* 3. Diagnosis */

const STAGES = ['Documents', 'Chunks', 'Search', 'Reranking', 'Prompt or model'] as const
type Stage = (typeof STAGES)[number]

const CASES: readonly { complaint: string; trace: readonly (readonly [string, string])[]; stage: Stage; why: string }[] = [
  {
    complaint: 'It says we have no parental leave policy. We do.',
    trace: [['Policy in the index', 'Yes, complete'], ['Position in hybrid search', '37 of 100'], ['Position after reranking', '14'], ['Passages in the prompt', '10']],
    stage: 'Reranking',
    why: 'Search found it. The reranker placed it 14th, and only 10 were kept. Keep more, or try another reranker on questions like this.',
  },
  {
    complaint: 'It gave the price of the wrong plan.',
    trace: [['Page in the index', 'Yes'], ['Text of the chunk', '“Team Business 2 GB 10 GB 1 TB 5 TB”'], ['Position after reranking', '1'], ['Answer cites', 'This chunk']],
    stage: 'Chunks',
    why: 'Everything after extraction worked. The table had already lost its rows and columns.',
  },
  {
    complaint: 'It does not know the travel rules we agreed on in May.',
    trace: [['Search for “travel” in the index', 'Only the 2024 version'], ['Page in the wiki', 'Draft, never published'], ['Answer', 'Quotes the 2024 rules']],
    stage: 'Documents',
    why: 'The system did its job with what it had. The new rules were never published, so they could not be indexed.',
  },
  {
    complaint: 'It said the warranty is three years. The page says two.',
    trace: [['Position after reranking', '1'], ['Text in the prompt', '“The warranty lasts two years.”'], ['Also in the prompt', '“Batteries: three years”'], ['Answer', '“Three years”, citing the first page']],
    stage: 'Prompt or model',
    why: 'The right passage was there. The model mixed it up with a similar one. Send fewer near misses and ask it to quote before it answers.',
  },
  {
    complaint: 'It cannot find anything about part KX-4410.',
    trace: [['Manual in the index', 'Yes, with “KX-4410”'], ['Position in vector search', 'Not in the top 100'], ['Keyword search', 'Not set up'], ['Best result', 'KX-4100']],
    stage: 'Search',
    why: 'Vector search does not tell part numbers apart. Add keyword search.',
  },
]

export function DiagnoseFigure() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<Stage | null>(null)
  const item = CASES[index]!
  return (
    <DiagramFigure title="Where did it go wrong?" example={REAL.diagnose}>
      <p className="quiz-count">Case {index + 1} of {CASES.length}</p>
      <h3>“{item.complaint}”</h3>
      <dl className="rag-trace">
        {item.trace.map(([name, value]) => (
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="row" role="group" aria-label="Where did it go wrong?">
        <span>Where did it go wrong?</span>
        {STAGES.map((stage) => (
          <button key={stage} type="button" className={`chip ${picked && stage === item.stage ? 'is-right' : ''}`} aria-pressed={picked === stage} disabled={picked !== null && picked !== stage && stage !== item.stage} onClick={() => setPicked(picked ?? stage)}>
            {stage}
          </button>
        ))}
      </div>
      {picked && (
        <p role="status">
          <strong className={picked === item.stage ? 'rag-good' : 'rag-bad'}>{picked === item.stage ? 'Right.' : `Not quite, it is “${item.stage}”.`}</strong> {item.why}
        </p>
      )}
      <div className="row">
        <button type="button" className="button" disabled={picked === null} onClick={() => { setIndex((index + 1) % CASES.length); setPicked(null) }}>Next case</button>
        <DrillButton topic={{ title: 'Seven ways to fail', content: <SevenFailures /> }}>All known failure types</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function SevenFailures() {
  const list = [
    ['Missing content', 'The documents do not hold the answer, and the system answers anyway.'],
    ['Missed in the ranking', 'The passage exists but ranked too low to be returned.'],
    ['Lost on the way', 'It was returned, but cut before the prompt was built.'],
    ['Not extracted', 'It was in the prompt, and the model overlooked it among noise or contradictions.'],
    ['Wrong format', 'You asked for a table and got a paragraph.'],
    ['Wrong level of detail', 'The answer is too general or too specific for this user.'],
    ['Incomplete', 'Correct, but leaves out part of what the passages said.'],
  ]
  return (
    <>
      <p>
        From a <a href="https://arxiv.org/abs/2401.05856" target="_blank" rel="noreferrer">2024 study</a>{' '}
        of three real systems. The first three happen before the model sees anything.
      </p>
      <ol className="figure numbered">
        {list.map(([name, text]) => (
          <li key={name}><b>{name}.</b> {text}</li>
        ))}
      </ol>
      <p>
        The study also concludes that a RAG system can only be fully validated while it is running. Real
        users ask things you did not think of, so logging is part of the product.
      </p>
    </>
  )
}

/* 4. Speed */

export function SpeedFigure() {
  const [rewrite, setRewrite] = useState(true)
  const [rerank, setRerank] = useState(true)
  const [parallel, setParallel] = useState(false)
  const [cached, setCached] = useState(false)
  const openTopic = useDrillDown()
  const parts = [
    { id: 'rewrite', name: 'Rewrite the question', ms: rewrite ? 400 : 0, more: <p>A model call before anything else can start. Use the smallest model that does it well, and skip it for the first message of a conversation.</p> },
    { id: 'embed', name: 'Embed the question', ms: 40, more: <p>One short text. Most of this is network time, so keep the embedding service in the same region.</p> },
    { id: 'search', name: 'Both searches', ms: parallel ? 40 : 75, more: <p>Keyword and vector search do not depend on each other. Run them at the same time, and you wait only for the slower one.</p> },
    { id: 'rerank', name: 'Rerank', ms: rerank ? 150 : 0, more: <p>Grows with the number and length of candidates. Going from 100 to 50 roughly halves it.</p> },
    { id: 'read', name: 'Model reads the prompt', ms: cached ? 350 : 700, more: <p>Grows with the length of the prompt. With an unchanged start, the provider can reuse work from earlier requests. This is prompt caching.</p> },
  ].filter((part) => part.ms > 0)
  const first = parts.reduce((sum, part) => sum + part.ms, 0)
  const write = 3000
  const total = first + write
  let start = 0
  return (
    <DiagramFigure title={`First word after ${(first / 1000).toFixed(1)} s, full answer after ${(total / 1000).toFixed(1)} s`} example={REAL.speed}>
      <ol className="timeline">
        {[...parts, { id: 'write', name: 'Write the answer', ms: write, more: <p>By far the longest part. Show words as they arrive, and the wait ends when the first one appears. Shorter answers are the only way to make this faster with the same model.</p> }].map((part) => {
          const left = (start / 4400) * 100
          start += part.ms
          return (
            <li key={part.id}>
              <button type="button" onClick={() => openTopic({ title: part.name, content: <><p>About {part.ms} ms in this example.</p>{part.more}</> })}>
                <span className="drillable">{part.name}</span>
                <span className="note-inline">{part.ms} ms</span>
                <span className="time-track"><span style={{ left: `${left}%`, width: `${(part.ms / 4400) * 100}%` }} /></span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="rag-stacked">
        <label className="check"><input type="checkbox" checked={rewrite} onChange={() => setRewrite(!rewrite)} />Rewrite the question first</label>
        <label className="check"><input type="checkbox" checked={rerank} onChange={() => setRerank(!rerank)} />Rerank 100 candidates</label>
        <label className="check"><input type="checkbox" checked={parallel} onChange={() => setParallel(!parallel)} />Run both searches at once</label>
        <label className="check"><input type="checkbox" checked={cached} onChange={() => setCached(!cached)} />Reuse the cached start of the prompt</label>
      </div>
      <figcaption>Example times to show the proportions. Measure your own, and look at the slowest 5% as well as the average.</figcaption>
      <div className="row">
        <DrillButton topic={{ title: 'What can be cached', content: <Caches /> }}>What can be cached?</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function Caches() {
  return (
    <>
      <FlowDiagram
        title="Four caches, from safe to risky"
        example={REAL.caches}
        steps={[
          { id: 'embed', label: 'Embeddings', detail: <p>The same text and model always give the same vector. Safe to keep for as long as you use the model.</p> },
          { id: 'prefix', label: 'Start of the prompt', detail: <p>The provider skips work for an identical beginning. It changes cost and speed, never the answer.</p> },
          { id: 'results', label: 'Search results', detail: <p>Safe only if the user’s permissions are part of the key, and if entries expire when documents change.</p> },
          { id: 'answers', label: 'Whole answers', detail: <p>“Semantic caches” return a stored answer for a similar question. Similar is not the same: “with VAT” and “without VAT” sit close together. Use it only for a fixed list of common questions.</p> },
        ]}
      />
      <p>
        A cached answer that ignores permissions shows one person’s data to another. It is one of the
        easiest ways to leak data from a system that is otherwise careful.
      </p>
    </>
  )
}

/* 5. Access */

const FILES = [
  { name: 'Salary bands 2026', groups: ['hr'], score: 0.93 },
  { name: 'Planned salary changes', groups: ['hr', 'board'], score: 0.9 },
  { name: 'Salaries of the board', groups: ['board'], score: 0.86 },
  { name: 'How pay is reviewed', groups: ['everyone'], score: 0.71 },
  { name: 'Payday calendar', groups: ['everyone'], score: 0.64 },
  { name: 'Expense rules', groups: ['everyone'], score: 0.41 },
] as const

export function AccessFigure() {
  const [user, setUser] = useState<'employee' | 'hr'>('employee')
  const [mode, setMode] = useState<'prompt' | 'after' | 'inside'>('prompt')
  const groups: readonly string[] = user === 'hr' ? ['everyone', 'hr'] : ['everyone']
  const may = (file: (typeof FILES)[number]) => file.groups.some((g) => groups.includes(g))
  const pool = mode === 'inside' ? FILES.filter(may) : FILES
  const top = pool.slice(0, 3)
  const used = mode === 'after' ? top.filter(may) : top
  const leaks = used.filter((file) => !may(file)).length
  return (
    <DiagramFigure title="“How are salaries decided?”" example={REAL.access}>
      <Choice legend="Asked by" options={[{ value: 'employee', label: 'An employee' }, { value: 'hr', label: 'Someone in HR' }]} value={user} onChange={setUser} />
      <Choice
        legend="Protection"
        options={[
          { value: 'prompt', label: 'A rule in the prompt' },
          { value: 'after', label: 'Filter the top 3' },
          { value: 'inside', label: 'Filter inside the search' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <ul className="sync-list">
        {FILES.map((file) => {
          const inside = used.includes(file)
          return (
            <li key={file.name} className={inside ? (may(file) ? 'embed' : 'leak') : 'out'}>
              <span>{file.name}</span>
              <b>{inside ? (may(file) ? 'In the prompt' : 'Leaked') : ''}</b>
            </li>
          )
        })}
      </ul>
      <p role="status">
        {leaks > 0
          ? `${leaks} ${leaks === 1 ? 'file' : 'files'} this person may not read reached the model. A rule like “do not reveal salaries” can be talked around. Text that is not in the prompt cannot leak.`
          : used.length < 3
            ? `Nothing leaked, but only ${used.length} of 3 places are filled, although more allowed files exist. The missing results also reveal that something is being hidden.`
            : 'Three allowed files, and nothing else ever left the database.'}
      </p>
      <div className="row">
        <DrillButton topic={{ title: 'Securing the index', content: <IndexSecurity /> }}>Other ways an index leaks</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function IndexSecurity() {
  return (
    <>
      <FlowDiagram
        title="Where permissions have to be right"
        example={REAL.permissions}
        steps={[
          { id: 'source', label: 'In the source', detail: <p>The wiki or drive decides who may read what. The assistant must never be more generous than the source.</p> },
          { id: 'copy', label: 'Copied to each chunk', detail: <p>Changes have to arrive quickly. If someone leaves a team, their access should end in minutes, not at the next nightly run.</p> },
          { id: 'query', label: 'In every search', detail: <p>Take the groups from the signed-in session. Row-level security in the database helps when a developer forgets the filter.</p> },
          { id: 'cache', label: 'In every cache', detail: <p>Permissions belong in the key, or one person receives another’s answer.</p> },
          { id: 'log', label: 'In the logs', detail: <p>Logs hold questions and passages. They need the same protection as the documents.</p> },
        ]}
      />
      <div className="figure">
        <h3>What people overlook</h3>
        <ul className="rag-list">
          <li>Vectors are not anonymous. Much of the original text can be recovered from them, so protect backups like the documents themselves.</li>
          <li>Scores and result counts reveal whether a document exists, even if its text stays hidden. Do not return them to users.</li>
          <li>A deleted document lives on in chunks, caches and backups. Plan how to remove it from each.</li>
        </ul>
        <figcaption>
          Based on the{' '}
          <a href="https://genai.owasp.org/llm2026/llm092026-vector-and-embedding-weaknesses/" target="_blank" rel="noreferrer">OWASP entry on vector and embedding weaknesses</a>.
        </figcaption>
      </div>
    </>
  )
}

/* 6. Patterns */

const node = (id: string, label: string, detail: string, more?: ReactNode): FlowNode => ({ id, label, detail: <p>{detail}</p>, more })

const PATTERNS = {
  single: {
    label: 'One search',
    use: 'Questions whose answer sits in one or two passages. This covers most support and policy questions.',
    cost: 'One model call. Predictable time and cost.',
    diagram: { steps: [node('q', 'Question', 'Rewritten if it is a follow-up.', inside('question')), node('s', 'Hybrid search', 'Words and meaning, filtered by permission.', inside('search')), node('r', 'Rerank', 'Keep the best few.', inside('rerank')), node('a', 'Answer', 'With citations.', inside('answer'))] },
  },
  agent: {
    label: 'Agentic',
    use: 'Questions that need several steps, such as “Did the customers who complained in May renew?”',
    cost: 'Several model calls, and a time you cannot predict. Set a limit on steps and tokens.',
    diagram: {
      steps: [
        node('think', 'Decide what is missing', 'The model reads the question and what it has found so far.'),
        node('tool', 'Pick a tool', 'Vector search, keyword search, a database query, or opening a file.', (
          <>
            <p>
              The tools can be very simple. Coding agents such as Claude Code mostly search files by exact
              text and open them, without a prepared index, so nothing can be out of date.
            </p>
            <p>
              In a <a href="https://arxiv.org/abs/2605.15184" target="_blank" rel="noreferrer">2026 comparison</a>, plain text search
              generally gave more accurate answers than vector search inside agents. The test used 116
              questions about long chats, and the program around the model mattered just as much. Do not
              conclude that vectors are obsolete.
            </p>
          </>
        )),
        node('read', 'Read the result', 'Useful passages stay, the rest is dropped.'),
        node('answer', 'Answer', 'Once it has enough, or when the limit is reached.'),
      ],
      loop: { from: 2, to: 0, label: 'until it has enough' },
    },
  },
  graph: {
    label: 'Graph',
    use: 'Questions about a whole collection, such as “What are the main themes in these interviews?” No single passage answers them.',
    cost: 'A model reads every document in advance, and again when documents change. Expensive to build.',
    diagram: {
      steps: [
        node('extract', 'Extract people and things', 'A model lists the entities in every chunk and how they are connected.', (
          <>
            <p>From “Mara moved the billing team to the new office in Porto”, a model might write down:</p>
            <ul className="figure rag-list">
              <li>Mara <b>leads</b> billing team</li>
              <li>billing team <b>works in</b> Porto office</li>
            </ul>
            <p>Doing this for every chunk is what makes the method expensive. The hard part is noticing that “Mara”, “M. Costa” and “our head of billing” are one person.</p>
          </>
        )),
        node('group', 'Find groups', 'Closely connected entities form communities.'),
        node('sum', 'Summarise each group', 'Written in advance, before anyone asks.'),
        node('partial', 'Partial answers', 'Each summary contributes what it knows about the question.'),
        node('final', 'Combine', 'The partial answers become one.'),
      ],
    },
  },
  route: {
    label: 'Router',
    use: 'Products with mixed questions: some need documents, some need numbers from a database, some need neither.',
    cost: 'One small model call to choose. A wrong choice gives a wrong answer, so test the router on its own.',
    diagram: {
      steps: [
        node('q', 'Question', '“How many orders shipped late last week?”'),
        node('route', 'Choose a path', 'A small model or simple rules pick where to look.', (
          <>
            <p>Give the model a short list of paths with one line on each, and let it return only the name of a path. Then test it like any classifier: a list of questions, each with the right path.</p>
            <p>When it is unsure, search the documents. An unnecessary search costs little, a skipped one costs the answer.</p>
          </>
        )),
        [
          node('docs', 'Documents', 'Policies and explanations. Use search.'),
          node('sql', 'Database', 'Counts and sums. Search cannot add up numbers, a query can.', (
          <>
            <p>A model can write the SQL. Protect the database as if a stranger wrote it:</p>
            <ul className="figure rag-list">
              <li>A read-only account that sees only the needed tables</li>
              <li>Row-level security for the signed-in user</li>
              <li>A time limit and a row limit for every query</li>
              <li>The query shown next to the answer, so that people can check it</li>
            </ul>
          </>
        )),
          node('none', 'Nothing', 'Greetings and thanks. Answer directly.'),
        ],
        node('a', 'Answer', 'It names where the information came from.'),
      ],
    },
  },
} as const

export function PatternsFigure() {
  const [id, setId] = useState<keyof typeof PATTERNS>('single')
  const pattern = PATTERNS[id]
  return (
    <div className="rag-stacked">
      <Choice
        legend="Pattern"
        options={(Object.keys(PATTERNS) as (keyof typeof PATTERNS)[]).map((value) => ({ value, label: PATTERNS[value].label }))}
        value={id}
        onChange={setId}
      />
      <FlowDiagram
        key={id}
        title={`${pattern.label === 'Graph' ? 'GraphRAG' : pattern.label === 'Agentic' ? 'Agentic search' : pattern.label}, step by step`}
        example={REAL[id]}
        steps={pattern.diagram.steps}
        loop={'loop' in pattern.diagram ? pattern.diagram.loop : undefined}
        caption={<><b>Use it for:</b> {pattern.use}<br /><b>It costs:</b> {pattern.cost}</>}
      />
    </div>
  )
}
