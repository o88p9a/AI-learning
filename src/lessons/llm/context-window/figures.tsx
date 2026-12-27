import { CASES } from './cases'
import { useState } from 'react'
import { Bars, compact, Figure, Flow, grouped, LessonLink, percent, Pick, Slider, Toggle } from '../ui'
import { reusable, tokensPerTurn, type Block } from './cache'

const PARTS = [
  { id: 'system', label: 'Instructions', className: 'part-a', max: 20_000, step: 500, start: 2000, what: 'The system prompt: who the assistant is, rules, format.' },
  { id: 'tools', label: 'Tool definitions', className: 'part-f', max: 60_000, step: 1000, start: 8000, what: 'Names, descriptions and parameters of every tool. Easy to forget, and sent with each request.' },
  { id: 'docs', label: 'Documents', className: 'part-d', max: 200_000, step: 5000, start: 60_000, what: 'Files, search results, retrieved passages. A page of text is roughly 500 tokens.' },
  { id: 'history', label: 'Conversation', className: 'part-b', max: 200_000, step: 5000, start: 40_000, what: 'All earlier messages, including tool results.' },
  { id: 'reply', label: 'Room for the reply', className: 'part-c', max: 64_000, step: 1000, start: 16_000, what: 'Thinking and answer. The reply counts too, so keep space free.' },
] as const

export function BudgetFigure() {
  const [window, setWindow] = useState(200_000)
  const [sizes, setSizes] = useState<Record<string, number>>(Object.fromEntries(PARTS.map((p) => [p.id, p.start])))
  const used = Object.values(sizes).reduce((a, b) => a + b, 0)
  const free = window - used
  return (
    <Figure
      title="Fill the window"
      example={CASES.fillWindow}
      caption="Window sizes differ by model. In late 2026, 200,000 and 1 million tokens are common for large hosted models."
      drills={[
        ...PARTS.slice(0, 5).map((p) => ({ title: p.label, content: <p>{p.what}</p> })),
        {
          title: 'Why there is a limit at all',
          content: (
            <>
              <p>
                Each new token is compared with every earlier one. For that, the model keeps numbers for each
                earlier token in GPU memory, so a longer window needs more memory for every single user. The
                model must also have been trained on texts of that length.
              </p>
              <p>
                <LessonLink id="attention" section="cache">See how large that memory gets.</LessonLink>
              </p>
            </>
          ),
        },
      ]}
    >
      <Pick<number> label="Window" options={[{ value: 128_000, label: '128K' }, { value: 200_000, label: '200K' }, { value: 1_000_000, label: '1M' }]} value={window} onChange={setWindow} />
      <div className="meter" aria-hidden="true">
        {PARTS.map((p) => (
          <span key={p.id} className={p.className} style={{ flexGrow: sizes[p.id] }} />
        ))}
        {free > 0 && <span className="free" style={{ flexGrow: free }} />}
      </div>
      <div className="llm-split">
        {PARTS.map((p) => (
          <div key={p.id} className={`swatched ${p.className}`}>
            <Slider label={p.label} shown={grouped(sizes[p.id]!)} value={sizes[p.id]!} min={0} max={p.max} step={p.step} onChange={(v) => setSizes({ ...sizes, [p.id]: v })} />
          </div>
        ))}
      </div>
      <p className={`llm-result ${free >= 0 ? 'good' : 'bad'}`} role="status">
        {free >= 0
          ? `${grouped(used)} tokens planned, ${grouped(free)} free.`
          : `${grouped(-free)} tokens too many. The API rejects the request, or the reply is cut off.`}
      </p>
    </Figure>
  )
}

export function ResendFigure() {
  const [turns, setTurns] = useState(10)
  const [perTurn, setPerTurn] = useState(600)
  const [cached, setCached] = useState(false)
  const sent = tokensPerTurn(turns, 2000, perTurn)
  const total = sent.reduce((a, b) => a + b, 0)
  // Tokens read from a cache are assumed to cost a tenth of the normal price.
  const billed = sent.reduce((sum, n, i) => sum + (cached && i > 0 ? sent[i - 1]! * 0.1 + (n - sent[i - 1]!) : n), 0)
  const max = Math.max(...sent)
  return (
    <Figure
      title="Input tokens sent on each turn"
      example={CASES.resend}
      caption="Starts with 2,000 tokens of instructions. Assumes cached tokens cost 10% of the normal price, which is typical but differs by provider. Some also charge extra for writing to the cache."
      drills={[
        {
          title: 'What is in request 3?',
          content: (
            <Flow
              title="The third request of a chat"
              example={CASES.thirdRequest}
              steps={[
                ['Instructions', 'The same as in requests 1 and 2.'],
                ['Question 1', 'Sent for the third time.'],
                ['Answer 1', 'The model’s own reply, sent back to it as input.'],
                ['Question 2', 'Sent for the second time.'],
                ['Answer 2', 'Also sent back.'],
                ['Question 3', 'The only new part.'],
              ]}
            />
          ),
        },
        {
          title: 'But my API remembers the chat',
          content: (
            <p>
              Some APIs store the conversation and let you send only an id. That saves traffic and code. The
              model still has to read everything, so the tokens still count towards the window, and usually
              towards the bill.
            </p>
          ),
        },
        {
          title: 'Rewriting history',
          content: (
            <p>
              The history is just data you send, so you can change it: remove a wrong turn, replace a long tool
              result by a summary, or fix an earlier answer. The model has no way to notice.
            </p>
          ),
        },
      ]}
    >
      <Slider label="Turns" shown={String(turns)} value={turns} min={1} max={30} onChange={setTurns} />
      <Slider label="New tokens per turn (question and answer)" shown={grouped(perTurn)} value={perTurn} min={100} max={3000} step={100} onChange={setPerTurn} />
      <Toggle label="Use prompt caching" checked={cached} onChange={setCached} />
      <svg className="llm-plot" viewBox="0 0 600 150" role="img" aria-label={`From ${sent[0]} tokens on turn 1 to ${max} on turn ${turns}`}>
        {sent.map((n, i) => {
          const width = 590 / turns
          const height = (n / max) * 140
          const fresh = cached && i > 0 ? ((n - sent[i - 1]!) / max) * 140 : height
          return (
            <g key={i}>
              <rect x={5 + i * width} y={150 - height} width={Math.max(2, width - 3)} height={height} fill="var(--weight)" opacity="0.28" />
              <rect x={5 + i * width} y={150 - height} width={Math.max(2, width - 3)} height={fresh} fill="var(--weight)" />
            </g>
          )
        })}
      </svg>
      <div className="plot-ends">
        <span>Turn 1</span>
        <span>Turn {turns}</span>
      </div>
      <p role="status">
        You typed and received {grouped(turns * perTurn)} tokens. The model read{' '}
        <strong>{grouped(total)}</strong>
        {cached && <>, billed like {grouped(Math.round(billed))}</>}.
      </p>
    </Figure>
  )
}

const CHAT = [
  { text: 'My order number is 4471.', key: true },
  { text: 'It arrived with a broken screen.', key: true },
  { text: 'Can you tell me about your shipping partners?', key: false },
  { text: 'And what are your opening hours?', key: false },
  { text: 'I prefer email over phone.', key: true },
  { text: 'So, can I get a replacement?', key: true },
]

const STRATEGIES = {
  drop: { label: 'Drop the oldest', keeps: [2, 3, 4, 5], note: 'Simple and predictable, but the order number is gone. The model has to ask again, or worse, makes one up.' },
  summary: { label: 'Summarise', keeps: [4, 5], note: 'Short, and the key facts survive if the summary is good. What it leaves out is lost, so tell it what must be kept.' },
  facts: { label: 'Store the facts', keeps: [4, 5], note: 'Your code saves important values in a database and adds them to each prompt. The most reliable option, and it also works across chats.' },
  search: { label: 'Search old messages', keeps: [0, 1, 5], note: 'Keep everything outside the window, and bring back what fits the current question. It works for very long histories, as long as the search finds the right parts.' },
} as const
type Strategy = keyof typeof STRATEGIES

export function FullFigure() {
  const [strategy, setStrategy] = useState<Strategy>('drop')
  const { keeps, note } = STRATEGIES[strategy]
  return (
    <Figure
      title="Six messages, room for about four"
      example={CASES.fourStrategies}
      caption="Faded messages are no longer sent to the model."
      drills={[
        {
          title: 'How compaction works',
          content: (
            <>
              <Flow
                title="Summarise before it is full"
                example={CASES.compaction}
                steps={[
                  ['Watch the size', 'After each turn, compare the token count with a limit, for example 80% of the window.'],
                  ['Summarise', 'Ask a model to write down goals, decisions, open points and exact values from the older part.'],
                  ['Replace', 'Send the summary instead of the old messages.'],
                  ['Keep the recent part', 'The last few turns stay word for word.'],
                ]}
                loop={{ from: 3, to: 0, label: 'continue the chat' }}
              />
              <p>Some APIs offer this as a built-in feature called compaction.</p>
            </>
          ),
        },
        {
          title: 'Clear old tool results',
          content: (
            <p>
              In agents, most of the window is usually tool output: file contents, search results, logs. Old
              results can often be removed without loss, because the model can run the tool again.{' '}
              <LessonLink id="agent-context" optional>The agent lessons go deeper.</LessonLink>
            </p>
          ),
        },
      ]}
    >
      <Pick
        label="Strategy"
        options={(Object.keys(STRATEGIES) as Strategy[]).map((value) => ({ value, label: STRATEGIES[value].label }))}
        value={strategy}
        onChange={setStrategy}
      />
      <ul className="cards">
        {(strategy === 'summary' || strategy === 'facts') && (
          <li className="card-row part-a">
            <span>
              <strong>{strategy === 'summary' ? 'Summary: ' : 'Facts from the database: '}</strong>
              {strategy === 'summary' ? 'Customer reports that order 4471 arrived with a broken screen.' : 'order = 4471, problem = broken screen, contact = email'}
            </span>
          </li>
        )}
        {CHAT.map((message, i) => (
          <li key={message.text} className={`card-row ${(keeps as readonly number[]).includes(i) ? '' : 'llm-off'}`}>
            {message.text}
          </li>
        ))}
      </ul>
      <p className="llm-result" role="status">{note}</p>
    </Figure>
  )
}

const DOCS = [
  { name: 'Refund policy 2026', tokens: 900, kind: 'needed' },
  { name: 'Refund policy 2023 (outdated)', tokens: 850, kind: 'distractor' },
  { name: 'Refund policy for business customers', tokens: 1100, kind: 'distractor' },
  { name: 'Company history', tokens: 6000, kind: 'noise' },
  { name: 'All press releases', tokens: 24_000, kind: 'noise' },
] as const

export function FocusFigure() {
  const [picked, setPicked] = useState<readonly number[]>([0, 1, 2, 3, 4])
  const docs = picked.map((i) => DOCS[i]!)
  const total = docs.reduce((sum, d) => sum + d.tokens, 0)
  const hasNeeded = docs.some((d) => d.kind === 'needed')
  const distractors = docs.filter((d) => d.kind === 'distractor').length
  const useful = hasNeeded && total ? 900 / total : 0
  return (
    <Figure
      title="“How long do I have to return my headphones?”"
      example={CASES.focus}
      caption="Choose which documents go into the prompt."
      drills={[
        {
          title: 'What the research shows',
          content: (
            <>
              <ul className="llm-plain-list">
                <li><strong>Position matters.</strong> “Lost in the Middle” (2023) found that models used information best at the start or end of a long prompt, and worst in the middle.</li>
                <li><strong>Length matters.</strong> Chroma tested 18 models in 2025. All became less reliable as the input grew, even on simple tasks. They called it context rot.</li>
                <li><strong>Lookalikes hurt.</strong> In the same study, even one passage that resembles the answer lowered accuracy.</li>
              </ul>
              <p>Newer models do better, but the pattern has not gone away. Test with prompts as long as your real ones.</p>
            </>
          ),
        },
        {
          title: 'Where to put the question',
          content: (
            <>
              <Flow
                title="Order for a long prompt"
                example={CASES.promptOrder}
                steps={[
                  ['Documents', 'Long material first, each with a title and a source.'],
                  ['Instructions', 'What to do with it, and in which format.'],
                  ['Question', 'Last, right before the reply starts.'],
                ]}
              />
              <p>
                Anthropic’s guide reports up to 30% better answers in its tests when the question comes after
                long documents instead of before them.
              </p>
            </>
          ),
        },
      ]}
    >
      <ul className="cards">
        {DOCS.map((doc, i) => (
          <li key={doc.name}>
            <Toggle
              label={`${doc.name}, ${grouped(doc.tokens)} tokens`}
              checked={picked.includes(i)}
              onChange={(on) => setPicked(on ? [...picked, i].sort() : picked.filter((x) => x !== i))}
            />
          </li>
        ))}
      </ul>
      <Bars
        label="Useful share"
        rows={[{ label: 'Useful text', size: useful, shown: percent(useful) }]}
      />
      <p className={`llm-result ${hasNeeded && distractors === 0 ? 'good' : 'bad'}`} role="status">
        {!hasNeeded
          ? 'The answer is not in the prompt. A model may fill the gap with a typical return period.'
          : distractors > 0
            ? `The answer is there, next to ${distractors} similar ${distractors === 1 ? 'policy' : 'policies'} with different numbers. That is the most likely source of a wrong answer.`
            : total > 5000
              ? 'The answer is easy to tell apart, but you pay for a lot of unrelated text on every request.'
              : 'Short, relevant and unambiguous. This is what good retrieval aims for.'}
      </p>
    </Figure>
  )
}

const BLOCKS: readonly (Block & { label: string })[] = [
  { id: 'time', label: 'Current time', tokens: 20, changes: true },
  { id: 'rules', label: 'Instructions', tokens: 3000, changes: false },
  { id: 'tools', label: 'Tool definitions', tokens: 6000, changes: false },
  { id: 'manual', label: 'Product manual', tokens: 20_000, changes: false },
  { id: 'question', label: 'User’s question', tokens: 100, changes: true },
]

export function CacheFigure() {
  const [blocks, setBlocks] = useState(BLOCKS)
  const total = blocks.reduce((sum, b) => sum + b.tokens, 0)
  const reused = reusable(blocks)
  const first = blocks.findIndex((b) => b.changes)
  const move = (i: number, by: number) => {
    const next = [...blocks]
    const [block] = next.splice(i, 1)
    next.splice(i + by, 0, block!)
    setBlocks(next)
  }
  return (
    <Figure
      title="Reorder the prompt to reuse more of it"
      example={CASES.cacheOrder}
      caption="Providers set further rules, such as a minimum length and how long the cache is kept."
      drills={[
        {
          title: 'What is actually cached',
          content: (
            <>
              <p>
                Not the answer. The server keeps the model’s internal numbers for the start of your prompt (the
                KV cache), so it can skip reading that part. The reply is still generated fresh.
              </p>
              <Flow
                title="A request with a cached start"
                example={CASES.cachedStart}
                steps={[
                  ['Compare', 'Does the prompt begin with exactly the same tokens as a recent one?'],
                  ['Load', 'Reuse the stored numbers up to the first difference.'],
                  ['Read the rest', 'Process only what follows.'],
                  ['Reply', 'Generated normally.'],
                ]}
              />
            </>
          ),
        },
        {
          title: 'Why one early change ruins it',
          content: (
            <p>
              Each token’s numbers depend on all tokens before it. If token 5 changes, everything after token 5
              has to be computed again. Tokens before it are not affected, because a token never sees later
              ones.
            </p>
          ),
        },
        {
          title: 'Common mistakes',
          content: (
            <ul className="llm-plain-list">
              <li>A timestamp or request id at the top of the system prompt.</li>
              <li>Tools or JSON keys in a different order each time.</li>
              <li>Personal details before the shared instructions.</li>
              <li>Editing old messages in the middle of a chat.</li>
            </ul>
          ),
        },
      ]}
    >
      <ol className="cards">
        {blocks.map((block, i) => {
          const hit = first === -1 || i < first
          return (
            <li key={block.id} className="card-row cache-row">
              <span>
                <strong>{block.label}</strong> <span className="llm-soft">{grouped(block.tokens)}, {block.changes ? 'changes every time' : 'always the same'}</span>
                <br />
                <span className={hit ? 'good-text' : 'bad-text'}>{hit ? 'reused' : 'read again'}</span>
              </span>
              <span className="row">
                <button type="button" className="chip" disabled={i === 0} aria-label={`Move ${block.label} up`} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="chip" disabled={i === blocks.length - 1} aria-label={`Move ${block.label} down`} onClick={() => move(i, 1)}>↓</button>
              </span>
            </li>
          )
        })}
      </ol>
      <p className={`llm-result ${reused / total > 0.9 ? 'good' : ''}`} role="status">
        <strong>{percent(reused / total)}</strong> of {compact(total)} tokens reused.
        {reused / total > 0.9 && ' Stable text first, changing text last.'}
      </p>
    </Figure>
  )
}
