import { useState } from 'react'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { DrillButton } from '../../../components/drill/DrillDown'
import { topicFor } from '../topics'
import { Bars, Choice, Slider } from '../ui'
import { CASES } from './cases'

const PARTS = [
  { topic: 'system-prompt', name: 'System prompt', tokens: 3, actor: 'code' },
  { topic: 'tool-definition', name: 'Tool definitions', tokens: 14, actor: 'code' },
  { topic: 'project-notes', name: 'Project notes and memory', tokens: 4, actor: 'data' },
  { topic: 'conversation', name: 'What people and the model said', tokens: 22, actor: 'person' },
  { topic: 'tool-result', name: 'Tool results', tokens: 96, actor: 'world' },
  { topic: 'free-space', name: 'Free, also needed for the reply', tokens: 61, actor: 'data' },
] as const

export function WindowFigure() {
  return (
    <DiagramFigure title="Inside a 200,000 token window" example={CASES.window}>
      <div className="window">
        {PARTS.map(({ topic, name, tokens, actor }) => (
          <DrillButton
            key={topic}
            className={`actor-${actor}`}
            topic={topicFor(topic) ?? { title: name, content: null }}
          >
            <span>{name}</span>
            <strong style={{ marginLeft: 'auto' }}>{tokens}K</strong>
          </DrillButton>
        ))}
      </div>
      <p className="note">
        Example values for a coding agent about 40 turns into a task. Select a part to open it.
      </p>
    </DiagramFigure>
  )
}

const START = 10_000
const PER_TURN = 2_000

/** Input tokens for a whole run, in units of the normal input price. */
function runCost(turns: number) {
  let plain = 0
  let cached = 0
  for (let turn = 0; turn < turns; turn++) {
    const before = turn === 0 ? 0 : START + PER_TURN * (turn - 1)
    const now = START + PER_TURN * turn
    plain += now
    cached += before * 0.1 + (now - before) * 1.25
  }
  return { plain, cached, sent: START + PER_TURN * (turns - 1) }
}

export function CostFigure() {
  const [turns, setTurns] = useState(30)
  const { plain, cached, sent } = runCost(turns)
  const format = (n: number) => `${Math.round(n / 1000).toLocaleString('en')}K`

  return (
    <DiagramFigure title="Input you pay for in one run" example={CASES.cost}>
      <Slider label={`${turns} turns`} min={1} max={80} value={turns} onChange={setTurns} />
      <Bars
        bars={[
          { label: 'Length of the final conversation', value: sent, text: format(sent) },
          { label: 'Paid without caching', value: plain, text: format(plain) },
          { label: 'Paid with caching', value: cached, text: format(cached) },
        ]}
      />
      <p>
        Without caching you pay for {(plain / sent).toFixed(1)} times the final conversation
        {turns > 1 && `, and caching saves ${Math.round((1 - cached / plain) * 100)}%`}.
      </p>
      <p className="note">
        Assumes 10,000 tokens at the start and 2,000 more per turn. Reading from the cache costs 10%
        of the normal price here and writing to it 125%, a common price model. Check your provider.
      </p>
    </DiagramFigure>
  )
}

const BLOCKS = [
  'Tool definitions',
  'System prompt',
  'Project notes',
  'Turn 1',
  'Turn 2',
  'Turn 3',
  'New message',
]
const CHANGES = [
  {
    id: 'append',
    name: 'Add a message at the end',
    from: 6,
    text: 'The best case. Everything before the new message is reused.',
  },
  {
    id: 'time',
    name: 'Put the current time in the system prompt',
    from: 1,
    text: 'It changes every second, so the cache never helps. Put the time in the newest message instead.',
  },
  {
    id: 'tool',
    name: 'Add a tool halfway',
    from: 0,
    text: 'Definitions come first, so the whole conversation is processed again. Decide on the tools before you start.',
  },
  {
    id: 'edit',
    name: 'Shorten turn 2',
    from: 4,
    text: 'You save space but pay to process everything after it again. Do it rarely, and clear a lot at once.',
  },
] as const

export function CacheFigure() {
  const [id, setId] = useState<(typeof CHANGES)[number]['id']>('append')
  const change = CHANGES.find((c) => c.id === id) ?? CHANGES[0]

  return (
    <DiagramFigure title="What does this change cost?" example={CASES.cache}>
      <Choice legend="You" options={CHANGES} value={id} onChange={setId} />
      <div className="window">
        {BLOCKS.map((name, i) => (
          <div key={name} className={i < change.from ? 'hit' : 'miss'}>
            <span>{name}</span>
            <strong>{i < change.from ? 'from cache' : i === 6 ? 'new' : 'processed again'}</strong>
          </div>
        ))}
      </div>
      <p role="status">{change.text}</p>
    </DiagramFigure>
  )
}

const LIMIT = 200
const BASE = 15
const TURNS = 40
const THOUGHT = 1
const RESULT = 9

type Strategy = 'none' | 'clear' | 'compact' | 'subagent'

/** Window size in thousands of tokens after each turn. */
function simulate(strategy: Strategy) {
  const sizes: { size: number; event: boolean }[] = []
  let size = BASE
  let results = 0
  for (let turn = 0; turn < TURNS; turn++) {
    const result = strategy === 'subagent' ? 1 : RESULT
    let event = false
    if (size + THOUGHT + result > LIMIT * 0.8 && strategy !== 'none') {
      event = true
      if (strategy === 'clear') {
        // The last three results stay.
        size -= (results - 3) * RESULT
        results = 3
      } else {
        size = BASE + 4
        results = 0
      }
    }
    size += THOUGHT + result
    results += 1
    sizes.push({ size, event })
    if (size > LIMIT) break
  }
  return sizes
}

const STRATEGIES: readonly { id: Strategy; name: string; text: string }[] = [
  {
    id: 'none',
    name: 'Do nothing',
    text: 'The run dies when the window is full, long before the task is done.',
  },
  {
    id: 'clear',
    name: 'Clear old results',
    text: 'Cheap, and it loses little, because a file can be read again. The agent’s own reasoning stays, so the window still grows slowly.',
  },
  {
    id: 'compact',
    name: 'Summarise',
    text: 'It can go on for a very long time. The price is detail: anything the summary leaves out is gone, so have important facts written to a file first.',
  },
  {
    id: 'subagent',
    name: 'Use subagents',
    text: 'Each search runs in a separate window and returns only a short summary. The main window stays small, but the total number of tokens goes up.',
  },
]

export function WindowSimulator() {
  const [id, setId] = useState<Strategy>('none')
  const sizes = simulate(id)
  const strategy = STRATEGIES.find((s) => s.id === id)
  const died = (sizes.at(-1)?.size ?? 0) > LIMIT
  const events = sizes.filter(({ event }) => event).length

  return (
    <DiagramFigure title="40 turns in a 200,000 token window" example={CASES.simulator}>
      <Choice legend="When it fills up" options={STRATEGIES} value={id} onChange={setId} />
      <div
        className="chart"
        role="img"
        aria-label={`Window size per turn. ${died ? `Full after ${sizes.length} turns` : 'Never full'}.`}
      >
        <hr style={{ bottom: `${(LIMIT / 220) * 100}%` }} />
        {Array.from({ length: TURNS }, (_, i) => {
          const turn = sizes[i]
          return (
            <span
              key={i}
              className={turn && turn.size > LIMIT ? 'over' : turn?.event ? 'event' : ''}
              style={{ height: turn ? `${(turn.size / 220) * 100}%` : 0, minHeight: turn ? 2 : 0 }}
            />
          )
        })}
      </div>
      <p role="status">
        <strong>
          {died
            ? `Full after ${sizes.length} turns.`
            : `All ${TURNS} turns done${events ? `, with ${events} ${events === 1 ? 'cleanup' : 'cleanups'} (blue)` : ''}.`}
        </strong>{' '}
        {strategy?.text}
      </p>
      <p className="note">
        Each bar is one turn, and the dashed line is the limit. The model assumes 9,000 tokens per
        tool result and 1,000 for everything else in a turn.
      </p>
    </DiagramFigure>
  )
}
