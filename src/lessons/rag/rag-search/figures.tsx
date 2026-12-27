import { useState, type ReactNode } from 'react'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { DrillButton, useDrillDown } from '../../../components/drill/DrillDown'
import { FlowDiagram } from '../../../components/FlowDiagram'
import { inside } from '../pipelineTopics'
import { tokenize } from '../examples/bm25'
import { HANDBOOK, passage, QUESTIONS, type Question } from '../engine/handbook'
import { hybridSearch, keywordIndex, keywordSearch, vectorSearch } from '../engine/search'
import { BarRows, Choice, compact, HitDetail, HitList, PassageText, QuestionPicker, Slider } from '../parts'
import { CASES } from './cases'

/* Opening */

const VERDICTS: Record<string, string> = {
  money: 'No page contains “money” or “back”, so keyword search finds nothing. Vector search knows that a refund is money coming back.',
  code: 'To vector search, two error codes look alike, and it puts the wrong one first. Keyword search matches the exact code.',
  big: 'Both find the right pages, each with a different third choice.',
  kept: 'Both agree. Most questions are like this.',
  sign: 'Keyword search finds the word “sign”. Vector search also finds the page about passwords, which never uses it.',
  phone: 'No page is about phone numbers, so both lists are empty. In a real system, vector search always returns something.',
}

export function DuelHero() {
  const [question, setQuestion] = useState(QUESTIONS[1]!)
  const { text, relevant } = question
  return (
    <DiagramFigure title="The same question, searched twice" heading="h2" example={CASES.hero} className="open-book">
      <QuestionPicker value={question} onChange={setQuestion} />
      <p role="status">{VERDICTS[question.id]}</p>
      <div className="duel">
        <div>
          <h2><span className="swatch keyword" />Keyword search</h2>
          <HitList kind="keyword" query={text} hits={keywordSearch(text)} relevant={relevant} max={3} empty="No page contains these words." />
        </div>
        <div>
          <h2><span className="swatch vector" />Vector search</h2>
          <HitList kind="vector" query={text} hits={vectorSearch(text)} relevant={relevant} max={3} empty="Nothing is close." />
        </div>
      </div>
      <p className="hero-note">Click a result to see how its score was calculated.</p>
    </DiagramFigure>
  )
}

/* 1. Inverted index */

const WORDS = ['plan', 'invoice', 'e4017', 'admin', 'file', 'billing', 'refund', 'day']

export function InvertedFigure() {
  const [word, setWord] = useState('billing')
  const openTopic = useDrillDown()
  const found = keywordIndex.postings.get(word) ?? new Map<number, number>()
  return (
    <DiagramFigure title="Pick a word from the index" example={CASES.inverted}>
      <div className="row" role="group" aria-label="Word">
        {WORDS.map((w) => (
          <button key={w} type="button" className="chip" aria-pressed={w === word} onClick={() => setWord(w)}>{w}</button>
        ))}
      </div>
      <p className="posting" role="status">
        <b>{word}</b>
        <span aria-hidden="true">→</span>
        {[...found].map(([id, count]) => (
          <span key={id} className="posting-id">page {id + 1}{count > 1 ? ` ×${count}` : ''}</span>
        ))}
      </p>
      <ol className="page-grid">
        {HANDBOOK.map((page, id) => (
          <li key={page.id}>
            <button
              type="button"
              className={found.has(id) ? 'rag-hit' : ''}
              onClick={() =>
                openTopic({
                  title: page.title,
                  content: (
                    <div className="figure">
                      <PassageText id={page.id} />
                      <h3>What the index stores for this page</h3>
                      <p>{[...new Set(tokenize(`${page.title}. ${page.text}`))].join(', ')}</p>
                      <figcaption>
                        Lowercase, without very common words, and with a plural “s” removed. A question goes
                        through exactly the same steps, otherwise “Invoices” would not match “invoice”.
                      </figcaption>
                    </div>
                  ),
                })
              }
            >
              <span>{id + 1}</span> <span className="drillable">{page.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <figcaption>Finding the pages took one lookup. The other pages were never read.</figcaption>
    </DiagramFigure>
  )
}

/* 2. BM25 */

export function Bm25Figure() {
  const [k1, setK1] = useState(1.2)
  const [b, setB] = useState(0.75)
  const [length, setLength] = useState(1)
  const [containing, setContaining] = useState(20)
  const total = 1000
  const idf = Math.log(1 + (total - containing + 0.5) / (containing + 0.5))
  const score = (count: number) => (idf * count * (k1 + 1)) / (count + k1 * (1 - b + b * length))
  const most = Math.log(1 + total) * 3.2
  const at = (count: number) => `${(count / 10) * 100} ${60 - (score(count) / most) * 60}`
  const curve = Array.from({ length: 41 }, (_, i) => at(i / 4)).join('L')
  return (
    <DiagramFigure title="Points for one word" example={CASES.bm25} className="keyword">
      <svg className="rag-curve" viewBox="0 0 100 60" preserveAspectRatio="none" role="img" aria-label={`One occurrence scores ${score(1).toFixed(1)}, ten score ${score(10).toFixed(1)}.`}>
        <path d={`M${curve}`} />
      </svg>
      <dl className="stats" role="status">
        <div><dt>Word occurs once</dt><dd>{score(1).toFixed(1)}</dd></div>
        <div><dt>Three times</dt><dd>{score(3).toFixed(1)}</dd></div>
        <div><dt>Ten times</dt><dd>{score(10).toFixed(1)}</dd></div>
      </dl>
      <Slider label="Passages that contain the word" shown={`${containing} of 1,000`} value={containing} min={1} max={1000} onChange={setContaining} />
      <Slider label="Passage length" shown={`${length} times the average`} value={length} min={0.25} max={4} step={0.25} onChange={setLength} />
      <Slider label="k1: how much repeats count" shown={k1.toFixed(1)} value={k1} min={0} max={3} step={0.1} onChange={setK1} />
      <Slider label="b: how much length counts" shown={b.toFixed(2)} value={b} min={0} max={1} step={0.05} onChange={setB} />
      <figcaption>Left to right: 0 to 10 occurrences in the passage. Set k1 to 0 and repeats stop mattering.</figcaption>
      <div className="row">
        <DrillButton topic={{ title: 'BM25 on a real question', content: <Bm25Worked /> }}>Work through a question</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function Bm25Worked() {
  const [question, setQuestion] = useState<Question>(QUESTIONS[2]!)
  const best = keywordSearch(question.text)[0]
  return (
    <>
      <QuestionPicker value={question} onChange={setQuestion} only={['code', 'big', 'kept', 'sign']} />
      {best && <HitDetail key={question.id} kind="keyword" query={question.text} id={best.id} />}
      <FlowDiagram
        title="The three ideas in the formula"
        example={CASES.bm25ideas}
        steps={[
          { id: 'rare', label: 'Rare words count more', detail: <p>A word in 1 of 1,000 passages tells you a lot. A word in 900 tells you almost nothing. This part is called IDF, inverse document frequency.</p> },
          { id: 'repeat', label: 'Repeats count less and less', detail: <p>The second occurrence is a good sign. The twentieth adds nothing new. The setting k1 bends the curve.</p> },
          { id: 'long', label: 'Long passages are discounted', detail: <p>A long passage contains more words by chance. The setting b says how strongly to correct for that.</p> },
        ]}
        caption="Elasticsearch and Lucene use k1 = 1.2 and b = 0.75 by default. They rarely need changing."
      />
    </>
  )
}

/* 3. Fusion */

export function FusionFigure() {
  const [question, setQuestion] = useState(QUESTIONS[4]!)
  const [k, setK] = useState(60)
  const { text, relevant } = question
  return (
    <DiagramFigure title="Two lists become one" example={CASES.fusion}>
      <QuestionPicker value={question} onChange={setQuestion} only={['money', 'code', 'big', 'kept', 'sign']} />
      <div className="fusion">
        <div>
          <h3>Keyword</h3>
          <HitList kind="keyword" query={text} hits={keywordSearch(text)} relevant={relevant} max={3} empty="Nothing found" />
        </div>
        <div>
          <h3>Vector</h3>
          <HitList kind="vector" query={text} hits={vectorSearch(text)} relevant={relevant} max={3} />
        </div>
        <div className="fused">
          <h3>Merged</h3>
          <HitList kind="hybrid" query={text} hits={hybridSearch(text, k)} relevant={relevant} max={4} />
        </div>
      </div>
      <Slider label="k: how much the top places stand out" value={k} min={1} max={100} onChange={setK} />
      <p role="status">
        First place is worth {(1 / (k + 1)).toFixed(4)} and tenth place {(1 / (k + 10)).toFixed(4)}, a
        factor of {((k + 10) / (k + 1)).toFixed(1)}.
      </p>
      <div className="row">
        <DrillButton topic={{ title: 'Why not add up the scores?', content: <WhyRanks /> }}>Why not add up the scores?</DrillButton>
        <DrillButton topic={{ title: 'Why not better embeddings?', content: <WhyNotEmbedding /> }}>Why not better embeddings?</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function WhyRanks() {
  const [weight, setWeight] = useState(50)
  const docs = [
    { label: 'Passage A', keyword: 14.2, vector: 0.71 },
    { label: 'Passage B', keyword: 6.1, vector: 0.83 },
    { label: 'Passage C', keyword: 0, vector: 0.85 },
  ]
  return (
    <>
      <p>Keyword scores have no upper limit. Vector scores crowd together, often between 0.7 and 0.9.</p>
      <div className="figure">
        <h3>Plain addition</h3>
        <BarRows rows={docs.map((d) => ({ label: `${d.label}: ${d.keyword} + ${d.vector}`, value: d.keyword + d.vector, shown: (d.keyword + d.vector).toFixed(1) }))} />
        <p>The keyword score decides everything. Vector search might as well be off.</p>
      </div>
      <div className="figure">
        <h3>Scaled to 0 to 1 first, then weighted</h3>
        <Slider label="Weight of vector search" shown={`${weight}%`} value={weight} min={0} max={100} step={5} onChange={setWeight} />
        <BarRows
          max={1}
          rows={docs.map((d) => {
            const value = (1 - weight / 100) * (d.keyword / 14.2) + (weight / 100) * ((d.vector - 0.71) / 0.14)
            return { label: d.label, value, shown: value.toFixed(2) }
          })}
        />
        <p>
          This can beat rank fusion, if you tune the weight on labelled questions of your own. Rank
          fusion needs no tuning, which makes it the better place to start.
        </p>
      </div>
    </>
  )
}

function WhyNotEmbedding() {
  return (
    <>
      <p>
        One vector per passage has a hard limit. With a fixed number of dimensions, there are
        combinations of results that no question vector can ever produce, whatever the training.
      </p>
      <div className="figure">
        <h3>A simple test that vectors fail</h3>
        <p>
          <a href="https://arxiv.org/abs/2508.21038" target="_blank" rel="noreferrer">Researchers at Google DeepMind</a>{' '}
          wrote 50,000 short profiles and asked questions like “Who likes quokkas?”. Leading embedding
          models did not find even 20% of the right profiles in their top 100. BM25 came close to a
          perfect score.
        </p>
      </div>
      <p>Two methods sit between the extremes:</p>
      <FlowDiagram
        title="From one vector to full reading"
        example={CASES.towardsReading}
        steps={[
          { id: 'one', label: 'One vector per passage', detail: <p>Small and fast. Everything the passage says is squeezed into one point.</p> },
          { id: 'sparse', label: 'Learned word weights', detail: <p>A model decides which words matter and adds related ones. The result fits in an ordinary keyword index. SPLADE is the best known.</p> },
          { id: 'multi', label: 'One vector per token', detail: <p>Each word of the question looks for its best match among the words of the passage. More accurate, and much more to store. ColBERT works this way.</p> },
          { id: 'cross', label: 'Read both together', detail: <p>A reranker. The most accurate, and far too slow for a whole collection.</p> },
        ]}
        caption="Further right means more accurate and more expensive."
      />
    </>
  )
}

/* 4. Reranking */

export function EncoderFigure() {
  const [kind, setKind] = useState<'separate' | 'together'>('separate')
  return (
    <div className="rag-stacked">
      <Choice
        legend="Read them"
        options={[
          { value: 'separate', label: 'Separately (embedding)' },
          { value: 'together', label: 'Together (reranker)' },
        ]}
        value={kind}
        onChange={setKind}
      />
      {kind === 'separate' ? (
        <FlowDiagram
          example={CASES.separate}
          key="separate"
          title="Vector search never sees the pair"
          steps={[
            [
              { id: 'q', label: 'Question', detail: <p>Read on its own, when it is asked.</p> },
              { id: 'p', label: 'Passage', detail: <p>Read on its own, days earlier, by a model that could not know what would be asked.</p> },
            ],
            [
              { id: 'qm', label: 'Model', detail: <p>Turns the question into one vector.</p>, more: inside('embed') },
              { id: 'pm', label: 'Same model', detail: <p>Turned the passage into one vector. This work is done once and reused for every question.</p> },
            ],
            { id: 'compare', label: 'Compare vectors', detail: <p>One multiplication and sum. Fast enough for millions of passages.</p>, more: <><p>Multiply the two vectors number by number and add up the results. For vectors of length 1, the sum is the cosine similarity: 1 means the same direction, 0 means unrelated.</p><p>The model had to squeeze each text into one list of numbers before it could know what the other text says. Small details, such as a “not”, often get lost there.</p><p><a href="#/rag-indexes">How an index avoids most comparisons</a></p></> },
          ]}
          caption="The technical name is bi-encoder."
        />
      ) : (
        <FlowDiagram
          example={CASES.together}
          key="together"
          title="A reranker reads the pair"
          steps={[
            { id: 'join', label: 'Question + passage', detail: <p>Joined into one text, once for every candidate.</p> },
            { id: 'model', label: 'Model', detail: <p>Every word of the question can attend to every word of the passage. It can notice “not refunded”, or that the passage covers annual plans and the question is about monthly ones.</p>, more: <p>This is ordinary attention, as in <a href="#/attention">How attention works</a>, with question and passage in the same sequence. Nothing can be prepared in advance, because the result depends on both.</p> },
            { id: 'score', label: 'One score', detail: <p>How well this passage answers this question. The candidates are sorted by it.</p> },
          ]}
          caption="The technical name is cross-encoder."
        />
      )}
    </div>
  )
}

const JUDGED: Record<string, { score: number; why: string }> = {
  password: { score: 0.94, why: 'Tells the reader how to get back in.' },
  e4071: { score: 0.71, why: 'One possible cause, with a fix.' },
  sso: { score: 0.18, why: 'About signing in, but it explains a feature, not a problem.' },
}

export function RerankFigure() {
  const [on, setOn] = useState(false)
  const openTopic = useDrillDown()
  const question = QUESTIONS[4]!
  const hits = hybridSearch(question.text).slice(0, 6)
  const ids = hits.map((hit) => hit.id)
  const judged = (id: string) => JUDGED[id] ?? { score: 0.02, why: 'Unrelated to signing in.' }
  const order = on ? ids.toSorted((a, b) => judged(b).score - judged(a).score) : ids
  return (
    <DiagramFigure title={question.text} example={CASES.rerank}>
      <Choice
        legend="Order"
        options={[
          { value: 'search', label: 'From hybrid search' },
          { value: 'rerank', label: 'After reranking' },
        ]}
        value={on ? 'rerank' : 'search'}
        onChange={(value) => setOn(value === 'rerank')}
      />
      <ol className="ranked" role="status">
        {order.map((id, i) => (
          <li key={id} className={on && judged(id).score < 0.3 ? 'dropped' : ''}>
            <button type="button" onClick={() => openTopic({ title: passage(id).title, content: <div className="figure"><PassageText id={id} /><p>{judged(id).why}</p><p className="note-inline">Position {ids.indexOf(id) + 1} in hybrid search, score {judged(id).score} from the reranker.</p></div> })}>
              <b>{i + 1}</b>
              <span className="drillable">{passage(id).title}</span>
              {on && <span className="hit-score">{judged(id).score.toFixed(2)}</span>}
            </button>
          </li>
        ))}
      </ol>
      <p>
        {on
          ? 'The password page moves up from third place. Single sign-on scores below 0.3 and is dropped, so it cannot distract the model.'
          : 'Two pages contain the word “sign”, so they rank above the one that helps.'}
      </p>
      <figcaption>The search order is real. The reranker’s scores were set by hand to show typical behaviour.</figcaption>
    </DiagramFigure>
  )
}

/* 5. Funnel */

export function FunnelFigure() {
  const [candidates, setCandidates] = useState(100)
  const [kept, setKept] = useState(10)
  const steps = [
    { id: 'all', width: 100, count: '1M', name: 'Stored chunks', text: 'Too many to read, so both indexes narrow them down without looking at most of them.', time: 0 },
    { id: 'search', width: 72, count: String(candidates), name: 'Candidates from hybrid search', text: 'Only one thing matters here: is the right passage somewhere in the list? Its position does not matter yet.', time: 20 },
    { id: 'rerank', width: 48, count: String(kept), name: 'Kept after reranking', text: 'Now the order matters. Whatever is cut here is lost to the model.', time: candidates * 1.5 },
    { id: 'prompt', width: 48, count: compact(kept * 400), name: 'Tokens in the prompt', text: 'At 400 tokens per chunk. The model reads all of it for every question.', time: 0 },
  ]
  return (
    <DiagramFigure title="From a million chunks to one prompt" example={CASES.funnel}>
      <ol className="funnel">
        {steps.map((step) => (
          <li key={step.id} style={{ '--share': `${step.width}%` }}>
            <DrillButton className="funnel-step" topic={{ title: step.name, content: <FunnelDetail id={step.id} text={step.text} /> }}>
              <b>{step.count}</b> {step.name}
            </DrillButton>
          </li>
        ))}
      </ol>
      <Slider label="Candidates" value={candidates} min={10} max={300} step={10} onChange={(value) => { setCandidates(value); setKept(Math.min(kept, value)) }} />
      <Slider label="Kept" value={kept} min={1} max={Math.min(50, candidates)} onChange={setKept} />
      <p role="status">
        Reranking takes about {Math.round(candidates * 1.5)} ms and cuts what the model reads from{' '}
        {compact(candidates * 400)} to {compact(kept * 400)} tokens.
      </p>
      <figcaption>Assumes 1.5 ms per candidate. Measure your own reranker, as they differ a lot.</figcaption>
    </DiagramFigure>
  )
}

function FunnelDetail({ id, text }: { id: string; text: string }): ReactNode {
  const extra: Record<string, ReactNode> = {
    all: <p><a href="#/rag-indexes">How vector search stays fast</a> shows how an index skips nearly all of them.</p>,
    search: <p>Measure it with recall at 100: how often the right passage is among the 100 candidates. If it is not, a reranker cannot bring it back.</p>,
    rerank: <p>In Anthropic’s tests, fetching 150 candidates and keeping 20 cut failed searches from 2.9% to 1.9%. Keep fewer if your chunks are long or your reranker is reliable.</p>,
    prompt: <p>More passages make it likelier that the answer is included, and also add text that can mislead. <a href="#/rag-answers/budget">From passages to a grounded answer</a> shows that trade-off.</p>,
  }
  return (
    <>
      <p>{text}</p>
      {extra[id]}
    </>
  )
}

/* 6. Rewriting */

const REWRITES = {
  follow: {
    label: 'Follow-up',
    before: 'How long do I have?',
    note: 'The user asked about returning an annual plan just before. Search does not know that, so it finds anything about time.',
    after: ['How long do I have to return an annual plan?'],
    how: 'A small model gets the conversation and writes a question that stands alone. Do this in every chat product.',
  },
  split: {
    label: 'Two questions in one',
    before: 'What is the maximum file size and how do I connect SSO?',
    note: 'One vector has to stand for two topics and lands between them.',
    after: ['What is the maximum file size?', 'How do I connect SSO?'],
    how: 'Split it, search for each part, and keep the best passages of each. This is also how to compare two products.',
  },
  hyde: {
    label: 'Invent an answer',
    before: 'locked out',
    note: 'Two words give search little to work with.',
    after: ['You forgot your password. Choose reset on the login page and use the link we email.'],
    how: 'A model writes a made-up answer, and you search for passages that look like it. The invented text is only used for searching and is then thrown away. The method is called HyDE.',
  },
} as const

export function RewriteFigure() {
  const [kind, setKind] = useState<keyof typeof REWRITES>('follow')
  const item = REWRITES[kind]
  return (
    <DiagramFigure title="What is typed, and what is searched" example={CASES.rewrite}>
      <Choice
        legend="Problem"
        options={(Object.keys(REWRITES) as (keyof typeof REWRITES)[]).map((value) => ({ value, label: REWRITES[value].label }))}
        value={kind}
        onChange={setKind}
      />
      <div className="before-after" role="status">
        <div>
          <h4>As typed</h4>
          <p className="chunk-result">{item.before}</p>
          <p>{item.note}</p>
          <HitList kind="hybrid" query={item.before} hits={hybridSearch(item.before)} max={2} />
        </div>
        <div>
          <h4>What we search for</h4>
          {item.after.map((query) => (
            <div key={query} className="rag-stacked">
              <p className="chunk-result">{query}</p>
              <HitList kind="hybrid" query={query} hits={hybridSearch(query)} max={item.after.length > 1 ? 1 : 2} />
            </div>
          ))}
        </div>
      </div>
      <p>{item.how}</p>
      <div className="row">
        <DrillButton
          topic={{
            title: 'When to rewrite',
            content: (
              <>
                <FlowDiagram
                  title="Spend time only where it helps"
                  example={CASES.whenRewrite}
                  steps={[
                    { id: 'chat', label: 'Is it a follow-up?', detail: <p>Rewrite it. This is the one case where skipping it breaks things visibly.</p> },
                    { id: 'first', label: 'Search', detail: <p>Search with the plain question first. For most questions this is enough.</p> },
                    { id: 'weak', label: 'Are the results weak?', detail: <p>If the best reranker score is low, try another form: split it, use other words, or invent an answer.</p> },
                    { id: 'again', label: 'Search again', detail: <p>Merge the new results with the old ones, and stop after one or two rounds.</p> },
                  ]}
                />
                <p>
                  Each rewrite is a model call before the search can even start, often 200 ms to a second.
                  An agent that decides for itself when to search again is the same idea taken further.
                </p>
              </>
            ),
          }}
        >
          When is it worth the time?
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}
