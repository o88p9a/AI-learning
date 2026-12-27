import { CASES } from './cases'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { useState, type ReactNode } from 'react'
import { DrillButton, useDrillDown } from '../../../components/drill/DrillDown'
import { FlowDiagram } from '../../../components/FlowDiagram'
import { chunkBySize, chunkRecursive } from '../examples/chunk'
import { cosine } from '../examples/vectorSearch'
import { planSync, type Chunk } from '../examples/sync'
import { HANDBOOK } from '../engine/handbook'
import { flatten } from '../engine/project'
import { embed, passageVectors, vectorSearch } from '../engine/search'
import { BarRows, Choice, HitDetail, HitList, Slider } from '../parts'

export const GUIDE = `Refunds

Annual plans can be returned within 30 days of purchase. We refund the full amount to the original payment method. After 30 days we refund the unused months instead.

Monthly plans are not refunded. If a plan renewed by mistake, tell us within three days. We will cancel the renewal and return the charge.

How refunds are paid

Card refunds take five to ten working days. Bank transfers take up to three weeks. We send an email when the money is on its way.

Extra storage

Extra storage follows the plan it was added to. It ends on the same day, and unused days are not paid back. Files above the limit stay readable for 60 days.`

type Method = 'size' | 'sentences'
const METHODS = [
  { value: 'size', label: 'Every N words' },
  { value: 'sentences', label: 'At natural breaks' },
] as const

const words = (text: string) => text.split(/\s+/).filter(Boolean)

/* Opening */

export function ChunkPlayground() {
  const [method, setMethod] = useState<Method>('size')
  const [size, setSize] = useState(25)
  const [overlap, setOverlap] = useState(0)
  const lap = method === 'size' ? Math.min(overlap, size - 5) : 0
  const chunks = method === 'size' ? chunkBySize(GUIDE, size, lap) : chunkRecursive(GUIDE, size)
  const openTopic = useDrillDown()
  return (
    <DiagramFigure title="One text, cut into chunks" heading="h2" example={CASES.playground} className="open-book">
      <Choice legend="Cut" options={METHODS} value={method} onChange={setMethod} />
      <div className="panels">
        <Slider label="Largest chunk" shown={`${size} words`} value={size} min={10} max={80} step={5} onChange={setSize} />
        {method === 'size' && (
          <Slider label="Repeat from the chunk before" shown={`${lap} words`} value={lap} min={0} max={20} step={5} onChange={setOverlap} />
        )}
      </div>
      <p role="status">
        {chunks.length} chunks, {words(chunks.join(' ')).length} words stored for a text of {words(GUIDE).length}.
      </p>
      <ol className="chunks">
        {chunks.map((chunk, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() =>
                openTopic({
                  title: `Chunk ${i + 1}`,
                  content: <ChunkAlone chunk={chunk} />,
                })
              }
            >
              <span>
                {lap > 0 && i > 0 && <mark>{words(chunk).slice(0, lap).join(' ')}</mark>}{' '}
                {i > 0 ? words(chunk).slice(lap).join(' ') : chunk}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="hero-note">Click a chunk to see it the way search will: on its own.</p>
    </DiagramFigure>
  )
}

function ChunkAlone({ chunk }: { chunk: string }) {
  const startsWhole = /^[A-Z]/.test(chunk)
  const endsWhole = /[.!?]$/.test(chunk)
  const hits = vectorSearch(chunk).slice(0, 3)
  return (
    <>
      <div className="figure">
        <p className="asked">{chunk}</p>
      </div>
      <ul>
        <li>{startsWhole ? 'It starts at a natural place.' : 'It starts in the middle of a sentence, so its first words mean little.'}</li>
        <li>{endsWhole ? 'It ends with a full sentence.' : 'It stops mid-sentence or at a heading. The rest is in the next chunk, which search may not return.'}</li>
        <li>{/refund/i.test(chunk) ? 'It says “refund”, so a search for that word can find it.' : 'It never says “refund”, so a keyword search for that word will not find it.'}</li>
      </ul>
      <div className="figure">
        <h3>Help pages closest to this chunk</h3>
        <HitList kind="vector" query={chunk} hits={hits} />
        <p className="note-inline">
          The vector is all that search knows about the chunk. A chunk about two topics lands between
          them, close to neither.
        </p>
      </div>
    </>
  )
}

/* 1. Extraction */

const EXTRACTS: Record<'page' | 'naive' | 'layout', { text: ReactNode; says: string }> = {
  page: {
    text: (
      <table className="rag-compare small-table">
        <thead>
          <tr><th scope="col">Plan</th><th scope="col">Largest file</th><th scope="col">Storage</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">Team</th><td>2 GB</td><td>1 TB</td></tr>
          <tr><th scope="row">Business</th><td>10 GB</td><td>5 TB</td></tr>
        </tbody>
      </table>
    ),
    says: 'A person reads this at a glance, because position carries the meaning.',
  },
  naive: {
    text: <pre className="prompt-text">{'Plan Largest file Storage Team\nBusiness 2 GB 10 GB 1 TB 5 TB\nPage 14 of 92'}</pre>,
    says: 'The text is all there, but nothing says which number belongs to which plan. The model will pair them up by guessing. The page number came along too.',
  },
  layout: {
    text: <pre className="prompt-text">{'| Plan     | Largest file | Storage |\n| -------- | ------------ | ------- |\n| Team     | 2 GB         | 1 TB    |\n| Business | 10 GB        | 5 TB    |'}</pre>,
    says: 'Rows and columns survive, so both search and the model can use them.',
  },
}

export function ExtractFigure() {
  const [view, setView] = useState<keyof typeof EXTRACTS>('page')
  return (
    <DiagramFigure title="The same table, three ways" example={CASES.extract}>
      <Choice
        legend="Show"
        options={[
          { value: 'page', label: 'The page' },
          { value: 'naive', label: 'Plain extraction' },
          { value: 'layout', label: 'Layout-aware' },
        ]}
        value={view}
        onChange={setView}
      />
      <div className="extract scroll">{EXTRACTS[view].text}</div>
      <p role="status">{EXTRACTS[view].says}</p>
      <div className="row">
        <DrillButton
          topic={{
            title: 'Which tool for which file',
            content: (
              <FlowDiagram
                title="Choosing an extractor"
                example={CASES.extractors}
                steps={[
                  { id: 'html', label: 'Web pages', detail: <p>Take the main content and drop menus and footers. Headings are already marked, so convert to Markdown.</p> },
                  { id: 'office', label: 'Word, slides', detail: <p>The file format stores structure. Read it directly instead of printing to PDF first.</p> },
                  { id: 'digital', label: 'Digital PDF', detail: <p>Text has coordinates but no structure. Use a parser that rebuilds columns and tables.</p> },
                  { id: 'scan', label: 'Scanned PDF', detail: <p>Only an image. It needs text recognition or a vision model, and costs far more per page.</p> },
                ]}
                caption="From cheapest to most expensive. Send each file to the cheapest tool that handles it."
              />
            ),
          }}
        >
          Choose a tool per file type
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 2. Size */

const ANSWER = 'If a plan renewed by mistake, tell us within three days. We will cancel the renewal and return the charge.'

export function SizeFigure() {
  const [size, setSize] = useState(40)
  const answer = words(ANSWER)
  const covered = (chunk: string) => answer.filter((_, i) => {
    // Matches in order, so a repeated short word elsewhere does not count.
    const run = answer.slice(Math.max(0, i - 1), i + 1).join(' ')
    return chunk.replace(/\s+/g, ' ').includes(run)
  }).length
  const chunk = chunkRecursive(GUIDE, size).reduce((best, c) => (covered(c) > covered(best) ? c : best))
  const flat = chunk.replace(/\s+/g, ' ')
  const has = covered(chunk) / answer.length
  const useful = Math.min(1, covered(chunk) / words(chunk).length)
  const parts = ANSWER.split(/(?<=\.) /).filter((sentence) => flat.includes(sentence))
  const marked = parts.join(' ')
  const at = marked ? flat.indexOf(marked) : -1
  return (
    <DiagramFigure title="My plan renewed by mistake. What now?" example={CASES.size}>
      <Slider label="Largest chunk" shown={`${size} words`} value={size} min={10} max={120} step={5} onChange={setSize} />
      <p className="chunk-result">
        {at < 0 ? flat : (
          <>
            {flat.slice(0, at)}
            <mark>{marked}</mark>
            {flat.slice(at + marked.length)}
          </>
        )}
      </p>
      <BarRows
        rows={[
          { label: 'Of the answer, found', value: has * 100, shown: `${Math.round(has * 100)}%` },
          { label: 'Of the chunk, useful', value: useful * 100, shown: `${Math.round(useful * 100)}%` },
        ]}
        max={100}
      />
      <p role="status">
        {has < 0.99
          ? 'Too small. The answer is cut, and the model sees only part of it.'
          : useful < 0.4
            ? 'Too large. The answer is there, surrounded by text about other things.'
            : 'About right. The whole answer, with little else.'}
      </p>
      <div className="row">
        <DrillButton topic={{ title: 'What a benchmark measured', content: <ChunkBenchmark /> }}>
          What did a benchmark find?
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

const BENCH = [
  { label: '200 tokens, no overlap', recall: 88.1, precision: 7.0 },
  { label: '400 tokens, no overlap', recall: 89.5, precision: 3.6 },
  { label: '400 tokens, 200 overlap', recall: 88.1, precision: 3.3 },
  { label: '800 tokens, 400 overlap', recall: 85.4, precision: 1.5 },
]

function ChunkBenchmark() {
  const [metric, setMetric] = useState<'recall' | 'precision'>('precision')
  return (
    <>
      <div className="figure">
        <Choice
          legend="Show"
          options={[
            { value: 'precision', label: 'Useful share of the text returned' },
            { value: 'recall', label: 'Share of the answer found' },
          ]}
          value={metric}
          onChange={setMetric}
        />
        <BarRows
          rows={BENCH.map((row) => ({ label: row.label, value: row[metric], shown: `${row[metric]}%`, strong: row.label.startsWith('200') }))}
          max={metric === 'recall' ? 100 : 8}
        />
        <figcaption>
          Recursive splitting, five chunks returned. Source:{' '}
          <a href="https://www.trychroma.com/research/evaluating-chunking" target="_blank" rel="noreferrer">Chroma, 2024</a>.
        </figcaption>
      </div>
      <p>
        The share of the answer found barely moves. The share of useful text differs almost five times,
        and you pay for every useless token. Overlap mostly added repeats.
      </p>
      <p>
        The test was small, with 472 generated questions. Use it to choose a starting point, then
        measure on your own documents.
      </p>
      <p>
        Smarter splitting is not a safe win either.{' '}
        <a href="https://arxiv.org/abs/2410.13070" target="_blank" rel="noreferrer">One study</a> found that
        cutting where the meaning changes often did no better than fixed sizes on real documents, and it
        costs more.
      </p>
    </>
  )
}

/* 3. Context */

const RAW = 'It ends on the same day, and unused days are not paid back.'
const ADDED = 'From the refund guide, section “Extra storage”. Explains what happens to extra storage when the plan it belongs to is cancelled.'
const RATES = [
  { label: 'Plain chunks, vectors only', value: 5.7 },
  { label: 'Context added, vectors only', value: 3.7 },
  { label: 'Context added, vectors and keywords', value: 2.9 },
  { label: 'The same, then reranked', value: 1.9 },
]

export function ContextFigure() {
  const [added, setAdded] = useState(false)
  const query = 'Do I get money back for extra storage?'
  const text = added ? `${ADDED} ${RAW}` : RAW
  const found = ['extra', 'storage', 'refund'].filter((word) => text.toLowerCase().includes(word))
  return (
    <DiagramFigure title={query} example={CASES.context}>
      <Choice
        legend="Chunk"
        options={[
          { value: 'raw', label: 'As it was cut' },
          { value: 'added', label: 'With context added' },
        ]}
        value={added ? 'added' : 'raw'}
        onChange={(value) => setAdded(value === 'added')}
      />
      <p className="chunk-result">
        {added && <><mark>{ADDED}</mark> </>}
        {RAW}
      </p>
      <p role="status">
        {found.length === 0
          ? 'This chunk holds the answer, but it never says what “it” is. Neither search has much to match.'
          : `Now it contains “${found.join('”, “')}”, and the model can tell what “it” refers to.`}
      </p>
      <h4>Right passage missing from the top 20</h4>
      <BarRows rows={RATES.map((row) => ({ ...row, shown: `${row.value}%`, strong: row.value === 1.9 }))} max={6} />
      <figcaption>
        Averages over several document sets, measured by{' '}
        <a href="https://www.anthropic.com/engineering/contextual-retrieval" target="_blank" rel="noreferrer">Anthropic in 2024</a>.
      </figcaption>
      <div className="row">
        <DrillButton
          topic={{
            title: 'Adding context step by step',
            content: (
              <>
                <FlowDiagram
                  title="For each chunk, once"
                  example={CASES.contextSteps}
                  steps={[
                    { id: 'send', label: 'Send document and chunk', detail: <p>The whole document goes first and the chunk last. With prompt caching, the document is paid for in full only once.</p> },
                    { id: 'write', label: 'Get a short context', detail: <p>A small model writes 50 to 100 tokens that say where the chunk comes from.</p> },
                    { id: 'join', label: 'Put it in front', detail: <p>Index the joined text in both the vector and the keyword index.</p> },
                    { id: 'keep', label: 'Keep the original', detail: <p>Store the plain chunk as well, so that citations quote your document and not the generated text.</p> },
                  ]}
                />
                <p>
                  Anthropic put the cost at about $1 per million document tokens in 2024. Try the free
                  version first: put the document title and section heading in front of every chunk.
                </p>
              </>
            ),
          }}
        >
          How the context is made
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 4. Embeddings */

const toMap = flatten(passageVectors)
const MAP = passageVectors.map(toMap)
const SPAN = Math.max(...MAP.flat().map(Math.abs)) * 1.18
const place = ([x, y]: [number, number]) => ({ x: 50 + (x / SPAN) * 46, y: 50 - (y / SPAN) * 46 })

export function MapFigure() {
  const [text, setText] = useState('How do I get my money back?')
  const openTopic = useDrillDown()
  const vector = embed(text)
  const known = vector.some((x) => x > 0)
  const you = place(toMap(vector))
  const order = passageVectors
    .map((v, i) => ({ i, score: cosine(vector, v) }))
    .sort((a, b) => b.score - a.score)
  return (
    <DiagramFigure title="Ask in your own words" example={CASES.ownWords}>
      <label className="question-picker">
        <span>Question</span>
        <input className="text-input" value={text} maxLength={120} onChange={(event) => setText(event.currentTarget.value)} />
      </label>
      <div className="row">
        {['I forgot my password', 'reimburse me', 'maximum video size'].map((sample) => (
          <button key={sample} type="button" className="chip" onClick={() => setText(sample)}>
            {sample}
          </button>
        ))}
      </div>
      <svg className="meaning-map" viewBox="0 0 100 100" role="img" aria-label="Map of the help pages and your question. The list below names the closest pages.">
        {known && order.slice(0, 3).map(({ i }) => {
          const p = place(MAP[i]!)
          return <line key={i} x1={you.x} y1={you.y} x2={p.x} y2={p.y} />
        })}
        {order.map(({ i }, rank) => {
          const p = place(MAP[i]!)
          const id = HANDBOOK[i]!.id
          return (
            <g
              key={i}
              className="map-page"
              transform={`translate(${p.x} ${p.y})`}
              onClick={() => openTopic({ title: HANDBOOK[i]!.title, content: <HitDetail kind="vector" query={text} id={id} /> })}
            >
              <circle r={4.4} className={known && rank < 3 ? 'near' : ''} />
              <text dy="1.5">{known ? rank + 1 : ''}</text>
            </g>
          )
        })}
        {known && <circle className="you" cx={you.x} cy={you.y} r={3} />}
      </svg>
      {known ? (
        <HitList kind="vector" query={text} hits={vectorSearch(text)} max={3} />
      ) : (
        <p role="status">This small model knows none of these words, so it cannot place the question.</p>
      )}
      <figcaption>
        Blue is your question. Pages are numbered from the closest. The map squeezes nine numbers into
        two, so the list is more exact. Its vocabulary of about 90 words was set by hand.
      </figcaption>
    </DiagramFigure>
  )
}

/* 5. The record */

const FIELDS: readonly { name: string; value: string; short: string; more: ReactNode }[] = [
  { name: 'id', value: 'refunds#3', short: 'Which chunk is this?', more: <p>Built from the document id and the position, so indexing the same document twice updates rows instead of adding copies.</p> },
  { name: 'text', value: '“Monthly plans are not…”', short: 'What the model will read', more: <p>Keep the original wording. Store any added context in a separate field, so citations quote the source.</p> },
  { name: 'embedding', value: '[0.61, 0.58, …]', short: 'Where it sits by meaning', more: <p>1,024 numbers at two bytes each take 2 KB, often more than the text itself. The next lesson shows how to shrink them.</p> },
  { name: 'groups', value: '[“support”, “finance”]', short: 'Who may read it', more: <p>Copied from the source system. When access changes there, it has to change here, so this field needs syncing as much as the text does.</p> },
  { name: 'url', value: '/help/refunds#monthly', short: 'Where a citation leads', more: <p>Point to the section, not only the page. A citation nobody can check quickly is not checked.</p> },
  { name: 'updated', value: '2026-11-02', short: 'How fresh it is', more: <p>Lets you prefer the newer of two versions, show the date to the reader, and find documents nobody has touched in years.</p> },
  { name: 'hash', value: '9f2c…', short: 'Has the text changed?', more: <p>A fingerprint of the text. If it is the same as last time, skip the embedding call.</p> },
  { name: 'model', value: 'embed-v3', short: 'Which model made the vector', more: <p>Vectors from two models cannot be compared, even at the same length. This field is how you move to a new model without mixing them.</p> },
]

export function RecordFigure() {
  const openTopic = useDrillDown()
  return (
    <DiagramFigure title="One stored chunk" example={CASES.record}>
      <ul className="record">
        {FIELDS.map((field) => (
          <li key={field.name}>
            <button type="button" onClick={() => openTopic({ title: field.name, content: <><p>{field.short}. For example: <code>{field.value}</code></p>{field.more}</> })}>
              <b className="drillable">{field.name}</b>
              <code>{field.value}</code>
              <span>{field.short}</span>
            </button>
          </li>
        ))}
      </ul>
    </DiagramFigure>
  )
}

/* 6. Sync */

const START: Chunk[] = ['Annual plans', 'Monthly plans', 'How refunds are paid', 'Extra storage'].map((id) => ({ id, hash: 'v1' }))
type Edit = 'edit' | 'delete' | 'model' | 'none'
const EDITS: Record<Edit, { label: string; now: Chunk[]; note: string }> = {
  none: { label: 'Nothing', now: START, note: 'All fingerprints match, so the run costs almost nothing.' },
  edit: { label: 'One section', now: START.map((c, i) => (i === 1 ? { ...c, hash: 'v2' } : c)), note: 'Only the changed chunk is embedded again.' },
  delete: { label: 'A section was removed', now: START.slice(0, 3), note: 'Removing is the step people forget. Without it, search keeps returning text that no longer exists.' },
  model: { label: 'The embedding model', now: START.map((c) => ({ ...c, hash: 'new-model' })), note: 'Every vector has to be made again, because vectors from two models cannot be compared.' },
}

export function SyncFigure() {
  const [edit, setEdit] = useState<Edit>('edit')
  const { now, note } = EDITS[edit]
  const plan = planSync(now, START)
  const status = (id: string) =>
    plan.remove.some((c) => c.id === id) ? 'remove' : plan.embed.some((c) => c.id === id) ? 'embed' : 'keep'
  const NAMES = { remove: 'Delete', embed: 'Embed again', keep: 'Keep' }
  return (
    <DiagramFigure title="What has to be embedded again?" example={CASES.sync}>
      <Choice
        legend="What changed?"
        options={(Object.keys(EDITS) as Edit[]).map((value) => ({ value, label: EDITS[value].label }))}
        value={edit}
        onChange={setEdit}
      />
      <ul className="sync-list" role="status">
        {START.map((chunk) => (
          <li key={chunk.id} className={status(chunk.id)}>
            <span>{chunk.id}</span>
            <b>{NAMES[status(chunk.id)]}</b>
          </li>
        ))}
      </ul>
      <p>{note}</p>
      <div className="row">
        <DrillButton topic={{ title: 'How a sync run works', content: <SyncRun /> }}>How does it notice?</DrillButton>
        {edit === 'model' && (
          <DrillButton
            topic={{
              title: 'Changing the model without downtime',
              content: (
                <FlowDiagram
                  title="Two indexes side by side"
                  example={CASES.twoIndexes}
                  steps={[
                    { id: 'build', label: 'Build a second index', detail: <p>Embed everything with the new model in the background. Users keep using the old index.</p> },
                    { id: 'both', label: 'Write to both', detail: <p>Every document change goes to both indexes, so the new one does not fall behind.</p> },
                    { id: 'compare', label: 'Compare', detail: <p>Run your test questions on both. A newer model is not always better on your documents.</p> },
                    { id: 'switch', label: 'Switch reads', detail: <p>Send questions to the new index, embedded with the new model. Both have to change together.</p> },
                    { id: 'drop', label: 'Remove the old one', detail: <p>Keep it for a few days first, so that going back takes one setting.</p> },
                  ]}
                />
              ),
            }}
          >
            Do it without downtime
          </DrillButton>
        )}
      </div>
    </DiagramFigure>
  )
}

function SyncRun() {
  return (
    <>
      <FlowDiagram
        title="One sync run"
        example={CASES.syncRun}
        steps={[
          { id: 'signal', label: 'A document changed', detail: <p>The source sends an event, or a job asks it every few minutes. Use a nightly full comparison as well, because events get lost.</p> },
          { id: 'chunk', label: 'Cut it again', detail: <p>With the same rules as before. If the rules changed, every chunk counts as changed.</p> },
          { id: 'hash', label: 'Fingerprint each chunk', detail: <p>Hash the text together with the name of the embedding model. The same input always gives the same short string.</p> },
          { id: 'compare', label: 'Compare with the index', detail: <p>Same fingerprint: keep. New or different: embed. In the index but no longer in the document: delete.</p> },
          { id: 'write', label: 'Write in one transaction', detail: <p>Otherwise a search in between finds half of the old version and half of the new one.</p> },
        ]}
      />
      <p>
        Changes in permissions do not change the text, so the fingerprint stays the same. Update them
        separately, and at least as quickly.
      </p>
    </>
  )
}
