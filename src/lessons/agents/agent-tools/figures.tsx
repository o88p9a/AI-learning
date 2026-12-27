import { useEffect, useState } from 'react'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { runTool, type Tool } from '../examples/tools'
import { Bars, Check, Choice, Slider } from '../ui'
import { CASES } from './cases'

const FIXES = [
  {
    id: 'name',
    label: 'Use a specific name',
    risk: 'The model confuses “process” with your other tools.',
  },
  {
    id: 'when',
    label: 'Say when to use it, and when not to',
    risk: 'The model refunds orders it has not looked up yet.',
  },
  {
    id: 'unit',
    label: 'Put the unit in the field name',
    risk: 'The model sends 4900, thinking of cents, and you refund €4,900.',
  },
  {
    id: 'enum',
    label: 'List the allowed reasons',
    risk: 'You get “broken”, “Broken!” and “it was damaged” as three different reasons.',
  },
  {
    id: 'example',
    label: 'Show what an order id looks like',
    risk: 'The model sends “order 1042” or “#1042” and the lookup fails.',
  },
] as const

type Fix = (typeof FIXES)[number]['id']

/** Turns a vague tool definition into a good one, a line at a time. */
export function ToolDesigner() {
  const [fixes, setFixes] = useState<readonly Fix[]>([])
  const has = (id: Fix) => fixes.includes(id)
  const definition = {
    name: has('name') ? 'refund_order' : 'process',
    description: has('when')
      ? 'Refunds part or all of one delivered order. Call get_order first. Do not use it for cancelled orders.'
      : 'Processes a refund.',
    input: {
      order_id: has('example') ? 'string, digits only, for example "1042"' : 'string',
      [has('unit') ? 'amount_eur' : 'amount']: 'number',
      reason: has('enum') ? '"damaged" | "late" | "wrong item"' : 'string',
    },
  }
  const risks = FIXES.filter(({ id }) => !has(id))

  return (
    <DiagramFigure title="Repair this tool" example={CASES.designer}>
      <div className="agent-checks">
        {FIXES.map(({ id, label }) => (
          <Check
            key={id}
            label={label}
            checked={has(id)}
            onChange={(on) => setFixes(on ? [...fixes, id] : fixes.filter((fix) => fix !== id))}
          />
        ))}
      </div>
      <pre className="payload">{JSON.stringify(definition, null, 2)}</pre>
      <div role="status" className={`verdict ${risks.length ? 'bad' : 'good'}`}>
        <strong>
          {risks.length ? 'What can still go wrong' : 'Clear enough for a new colleague'}
        </strong>
        {risks.length ? (
          <ul className="plain-list">
            {risks.map(({ id, risk }) => (
              <li key={id}>{risk}</li>
            ))}
          </ul>
        ) : (
          <p>
            That is the test to use. If a person would have to ask, the model will have to guess.
          </p>
        )}
      </div>
    </DiagramFigure>
  )
}

const REFUND: Tool = {
  name: 'refund_order',
  description: 'Refunds one delivered order.',
  input: {
    order_id: { type: 'string', description: 'Digits only, for example "1042".' },
    amount_eur: { type: 'number', description: 'Euros, up to what was paid.' },
    reason: { type: 'string', description: 'Why.', enum: ['damaged', 'late', 'wrong item'] },
  },
  run: async ({ amount_eur }) => {
    if ((amount_eur as number) > 49) {
      throw new Error(`${amount_eur} is more than the 49 EUR that was paid. Use 49 or less.`)
    }
    return 'Refund r_88 created. It arrives in 3 to 5 days.'
  },
}

const GOOD = { order_id: '1042', amount_eur: 49, reason: 'damaged' }
const CALLS = [
  { id: 'good', name: 'Correct', call: { name: 'refund_order', input: GOOD } },
  {
    id: 'missing',
    name: 'Field missing',
    call: { name: 'refund_order', input: { order_id: '1042', reason: 'damaged' } },
  },
  {
    id: 'type',
    name: 'Wrong type',
    call: { name: 'refund_order', input: { ...GOOD, amount_eur: '49 euros' } },
  },
  {
    id: 'enum',
    name: 'Unknown reason',
    call: { name: 'refund_order', input: { ...GOOD, reason: 'broken' } },
  },
  {
    id: 'rule',
    name: 'Too much money',
    call: { name: 'refund_order', input: { ...GOOD, amount_eur: 99 } },
  },
  {
    id: 'tool',
    name: 'Invented tool',
    call: { name: 'cancel_order', input: { order_id: '1042' } },
  },
]

/** Sends good and bad requests through the lesson's own runTool. */
export function ErrorPlayground() {
  const [id, setId] = useState('missing')
  const [result, setResult] = useState<Awaited<ReturnType<typeof runTool>>>()
  const call = CALLS.find((c) => c.id === id)?.call

  useEffect(() => {
    let current = true
    if (call)
      void runTool([REFUND], { id: 'toolu_01', ...call }).then((r) => current && setResult(r))
    return () => {
      current = false
    }
  }, [call])

  return (
    <DiagramFigure title="Send a request" example={CASES.errors}>
      <Choice legend="The model sends" options={CALLS} value={id} onChange={setId} />
      <pre className="payload">
        {call?.name}({JSON.stringify(call?.input, null, 2)})
      </pre>
      {result && (
        <div role="status" className={`verdict ${result.isError ? 'bad' : 'good'}`}>
          <strong>
            {result.isError ? 'The model reads this error' : 'The model reads this result'}
          </strong>
          <p>{result.text}</p>
        </div>
      )}
      <p className="note">This runs the TypeScript below. Each error says what to change.</p>
    </DiagramFigure>
  )
}

const LOOKUPS = [
  { name: 'Order', seconds: 1 },
  { name: 'Parcel', seconds: 3 },
  { name: 'Customer', seconds: 2 },
]
const THINK = 2

/** The same three lookups, one per turn or all in one turn. */
export function ParallelFigure() {
  const [mode, setMode] = useState<'one' | 'all'>('one')
  let clock = 0
  const thinking: { start: number; length: number }[] = []
  const think = () => {
    thinking.push({ start: clock, length: THINK })
    clock += THINK
  }
  const rows: { name: string; start: number; length: number }[] = []

  if (mode === 'one') {
    for (const { name, seconds } of LOOKUPS) {
      think()
      rows.push({ name, start: clock, length: seconds })
      clock += seconds
    }
  } else {
    think()
    rows.push(...LOOKUPS.map(({ name, seconds }) => ({ name, start: clock, length: seconds })))
    clock += Math.max(...LOOKUPS.map(({ seconds }) => seconds))
  }
  think()

  const place = ({ start, length }: { start: number; length: number }) => ({
    left: `${(start / 14) * 100}%`,
    width: `${(length / 14) * 100}%`,
  })

  return (
    <DiagramFigure title="Three lookups on a clock" example={CASES.parallel}>
      <Choice
        legend="The model asks for"
        options={[
          { id: 'one', name: 'One per turn' },
          { id: 'all', name: 'All three at once' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <ul className="lanes">
        <li className="actor-model">
          Model thinking
          <div className="track">
            {thinking.map((part, i) => (
              <span key={i} style={place(part)} />
            ))}
          </div>
        </li>
        {rows.map((row) => (
          <li key={row.name} className="actor-world">
            {row.name} lookup
            <div className="track">
              <span style={place(row)} />
            </div>
          </li>
        ))}
      </ul>
      <p role="status">
        <strong>{clock} seconds</strong>, with {thinking.length} model calls. The times are
        examples: 2 seconds per model call, and 1, 3 and 2 seconds for the lookups.
      </p>
    </DiagramFigure>
  )
}

/** 58 tools took about 55,000 tokens in Anthropic's measurement. */
const PER_TOOL = 950

export function ToolBudget() {
  const [count, setCount] = useState(58)
  const all = count * PER_TOOL
  const search = 500 + Math.min(count, 5) * PER_TOOL
  const format = (n: number) => `${(n / 1000).toFixed(1)}K tokens`

  return (
    <DiagramFigure title="What the tool list costs before the first question" example={CASES.budget}>
      <Slider
        label={`${count} tools connected`}
        min={5}
        max={200}
        value={count}
        onChange={setCount}
      />
      <Bars
        max={200 * PER_TOOL}
        bars={[
          { label: 'Load every definition', value: all, text: format(all) },
          { label: 'Search, then load the 5 that match', value: search, text: format(search) },
        ]}
      />
      <p>
        {all > 10_000
          ? 'Anthropic suggests tool search once definitions take more than about 10,000 tokens.'
          : 'At this size, load them all. Searching would only add a step.'}
      </p>
      <p className="note">
        An estimate from one measurement: 58 tools took about 55,000 tokens, so roughly 950 each.
        Yours will differ.
      </p>
    </DiagramFigure>
  )
}
