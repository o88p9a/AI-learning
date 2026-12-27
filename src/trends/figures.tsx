import { useState, type ReactNode } from 'react'
import { DiagramFigure } from '../components/diagrams/DiagramFrame'
import { DrillButton, useDrillDown, type DrillTopic } from '../components/drill/DrillDown'
import { Choice } from '../lessons/attention/Sentence'
import { percent } from '../lessons/attention/format'
import { CASES } from './cases'
import { CHECKED, EU_DATES, OPEN_LAGS, SEARCH_RESULTS, SYSTEMS, type Delivery, type System } from './data'
import {
  bottleneck,
  cacheShare,
  longDate,
  monthsBefore,
  quartersToBreakEven,
  relativeBill,
  runSucceeds,
  visibleTokens,
  type LayerKind,
  type Stage,
} from './model'
import { agentTopic, BALANCER, RISK_TOPICS, runTopic, SERVER } from './topics/harness'
import { lagTopic, layerTopic, priceTopic } from './topics/models'
import { searchTopic } from './topics/retrieval'
import { dutyTopic, stageTopic } from './topics/system'

/** A part of a figure that opens. Its click area covers the nearest `.opens` element. */
function Part({ topic, children }: { topic: DrillTopic; children: ReactNode }) {
  return (
    <DrillButton topic={topic} className="part-button">
      {children}
    </DrillButton>
  )
}

/* Longer runs */

const RUN_LENGTHS = [5, 10, 25, 50, 100, 200]
const CAUGHT = { none: 0, tests: 0.8 }

export function RunFigure() {
  const [step, setStep] = useState(98)
  const [check, setCheck] = useState<keyof typeof CAUGHT>('none')
  const results = RUN_LENGTHS.map((steps) => ({
    steps,
    chance: runSucceeds(step / 100, steps, CAUGHT[check]),
  }))

  return (
    <DiagramFigure title="How errors add up in a long run" example={CASES.run}>
      <label className="slider">
        <span>
          Each step is right <strong>{step}%</strong> of the time
        </span>
        <input
          type="range"
          min={90}
          max={99.5}
          step={0.5}
          value={step}
          aria-valuetext={`${step}%`}
          onChange={(event) => setStep(Number(event.currentTarget.value))}
        />
      </label>
      <Choice
        legend="After each step"
        options={[
          { value: 'none', label: 'Carry on' },
          { value: 'tests', label: 'Run a check' },
        ]}
        value={check}
        onChange={setCheck}
      />
      <table className="bars">
        <caption>Chance that the whole run is right</caption>
        <thead>
          <tr>
            <th scope="col">Steps</th>
            <th scope="col">Chance</th>
          </tr>
        </thead>
        <tbody>
          {results.map(({ steps, chance }) => (
            <tr key={steps} className="part-opens">
              <th scope="row">
                <Part topic={runTopic(steps, step / 100, CAUGHT[check])}>{steps}</Part>
              </th>
              <td>
                <span className="bar-track">
                  <span className="bar" style={{ width: `${chance * 80}%` }} />
                  {percent(chance)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        A simplified model, not a measurement. Steps are independent, the check catches 80% of
        wrong steps, and a caught step gets one retry.
      </figcaption>
    </DiagramFigure>
  )
}

/* Price */

const WORK = [
  { value: '1', label: 'The same' },
  { value: '10', label: '10 times' },
  { value: '100', label: '100 times' },
] as const
const QUARTERS = [0, 1, 2, 3, 4, 5, 6, 7, 8]

const multiple = (value: number) =>
  `${value >= 10 ? Math.round(value) : value >= 1 ? Number(value.toFixed(1)) : Number(value.toPrecision(1))}×`

export function PriceFigure() {
  const [choice, setChoice] = useState<(typeof WORK)[number]['value']>('10')
  const work = Number(choice)
  const breakEven = quartersToBreakEven(work)
  const openTopic = useDrillDown()

  return (
    <DiagramFigure title="Bill per task, compared with today" example={CASES.price}>
      <Choice legend="Model work per task" options={WORK} value={choice} onChange={setChoice} />
      <div>
        <div
          className="columns price-columns"
          role="group"
          aria-label="Bill by quarter"
        >
          {QUARTERS.map((q) => (
            <button
              key={q}
              type="button"
              className="column-slot"
              aria-label={`Quarter ${q}: ${multiple(relativeBill(work, q))}`}
              onClick={() => openTopic(priceTopic(work, q, multiple))}
            >
              <span>{multiple(relativeBill(work, q))}</span>
              <span
                className={`column ${relativeBill(work, q) > 1 ? 'above' : ''}`}
                style={{ height: `${(relativeBill(work, q) / work) * 110}px` }}
              />
            </button>
          ))}
        </div>
        <div className="price-axis" aria-hidden="true">
          {QUARTERS.map((q) => (
            <span key={q}>{q === 0 ? 'Now' : `Q${q}`}</span>
          ))}
        </div>
      </div>
      <p aria-live="polite">
        {work === 1
          ? 'With the same work per task, the bill halves roughly every quarter.'
          : `An agent that does ${work} times the work costs more than today for ${breakEven - 1} quarters, and less from quarter ${breakEven}.`}
      </p>
      <figcaption>
        Assumes the 47% quarterly fall continues and that you move to the cheapest model that is
        good enough every quarter. Few teams do. Pink columns cost more than today. Select a column to see what is in it.
      </figcaption>
    </DiagramFigure>
  )
}

/* Attention patterns */

const PATTERNS: Record<string, { label: string; layers: readonly LayerKind[] }> = {
  full: { label: 'All full', layers: ['full', 'full', 'full', 'full'] },
  mixed: { label: 'Mixed', layers: ['window', 'window', 'window', 'full'] },
  window: { label: 'All windowed', layers: ['window', 'window', 'window', 'window'] },
}
const PATTERN_OPTIONS = Object.entries(PATTERNS).map(([value, { label }]) => ({ value, label }))
const GRID = 14
const GRID_WINDOW = 3
const REAL_WINDOW = 4096
const CONTEXTS = [8_192, 32_768, 131_072, 1_048_576]

const tokenCount = (tokens: number) =>
  tokens >= 1_048_576 ? `${tokens / 1_048_576}M` : `${tokens / 1024}K`

function LayerGrid({ kind, index }: { kind: LayerKind; index: number }) {
  return (
    <div className="part-opens">
      <svg viewBox={`0 0 ${GRID} ${GRID}`} role="img" aria-label={kind === 'full' ? 'Full attention' : 'Windowed attention'} className="layer-grid">
        {Array.from({ length: GRID }, (_, row) =>
          Array.from({ length: row + 1 }, (_, column) => {
            const seen = row - column < visibleTokens(kind, row, GRID_WINDOW)
            return (
              <rect
                key={`${row}-${column}`}
                className={seen ? 'seen' : undefined}
                x={column + 0.06}
                y={row + 0.06}
                width={0.88}
                height={0.88}
              />
            )
          }),
        )}
      </svg>
      <Part topic={layerTopic(kind, index)}>Layer {index + 1}</Part>
    </div>
  )
}

export function PatternFigure() {
  const [pattern, setPattern] = useState('mixed')
  const [size, setSize] = useState(3)
  const layers = PATTERNS[pattern]?.layers ?? []
  const context = CONTEXTS[size] ?? 8_192

  return (
    <DiagramFigure title="What each layer can read" example={CASES.pattern}>
      <Choice legend="Layers" options={PATTERN_OPTIONS} value={pattern} onChange={setPattern} />
      <div className="layer-grids">
        {layers.map((kind, i) => (
          <LayerGrid key={i} kind={kind} index={i} />
        ))}
      </div>
      <label className="slider">
        <span>
          Context length: <strong>{tokenCount(context)} tokens</strong>
        </span>
        <input
          type="range"
          min={0}
          max={CONTEXTS.length - 1}
          value={size}
          aria-valuetext={`${tokenCount(context)} tokens`}
          onChange={(event) => setSize(Number(event.currentTarget.value))}
        />
      </label>
      <p aria-live="polite">
        These four layers keep{' '}
        <strong>{percent(cacheShare(layers, context, REAL_WINDOW))}</strong> of the KV cache that
        four full layers would need.
      </p>
      <figcaption>
        Each row is a token, and filled cells are the tokens it can read. The grids draw a window of{' '}
        {GRID_WINDOW} tokens. The calculation uses a window of {tokenCount(REAL_WINDOW)}.
      </figcaption>
    </DiagramFigure>
  )
}

/* Open models */

const LONGEST_LAG = 30

export function OpenFigure() {
  return (
    <DiagramFigure title="How far open models trail the best closed model" example={CASES.open}>
      <div className="scroll">
        <table className="lags">
          <caption className="visually-hidden">Months behind, by kind of model</caption>
          <thead>
            <tr>
              <th scope="col">What you run</th>
              <th scope="col">Behind by</th>
              <th scope="col">Like the frontier of</th>
            </tr>
          </thead>
          <tbody>
            {OPEN_LAGS.map(({ name, from, to }, i) => (
              <tr key={name} className="part-opens">
                <th scope="row">
                  <Part topic={lagTopic(name, i, to)}>{name}</Part>
                </th>
                <td>
                  <span className="bar-track">
                    <span className="bar" style={{ width: `${(to / LONGEST_LAG) * 45}%` }} />
                    {from === to ? Math.round(to) : `${from} to ${to}`} months
                  </span>
                </td>
                <td>{monthsBefore(CHECKED, to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        Averages from Epoch AI. “Laptop-sized” means under 40 billion parameters, small enough for a
        MacBook Pro with 48 GB of memory. The last column counts back from {longDate(CHECKED)}, from
        the longer end of a range.
      </figcaption>
    </DiagramFigure>
  )
}

/* Retrieval */

const LOWEST = 30

const place = (accuracy: number) => `${((accuracy - LOWEST) / (100 - LOWEST)) * 100}%`

export function SearchFigure() {
  const [delivery, setDelivery] = useState<Delivery>('inline')
  const wins = SEARCH_RESULTS.filter((x) => x.grep[delivery] > x.vector[delivery]).length

  return (
    <DiagramFigure title="Grep against vector search" example={CASES.search}>
      <Choice
        legend="Results arrive"
        options={[
          { value: 'inline', label: 'In the prompt' },
          { value: 'file', label: 'In a file to open' },
        ]}
        value={delivery}
        onChange={setDelivery}
      />
      <p aria-live="polite">
        Grep wins <strong>{wins} of {SEARCH_RESULTS.length}</strong> pairs.
      </p>
      <p className="row legend">
        <span className="query"><span className="swatch" />Grep</span>
        <span className="key"><span className="swatch" />Vector search</span>
      </p>
      <ul className="dots">
        {SEARCH_RESULTS.map((x) => {
          const grep = x.grep[delivery]
          const vector = x.vector[delivery]
          return (
            <li key={`${x.model} ${x.harness}`} className="part-opens">
              <Part topic={searchTopic(x)}>
                {x.model} <span className="soft">in {x.harness}</span>
              </Part>
              <span className="visually-hidden">
                grep {grep}%, vector search {vector}%
              </span>
              <span className="dot-track" aria-hidden="true">
                <span
                  className="dot-gap"
                  style={{
                    left: place(Math.min(grep, vector)),
                    right: `calc(100% - ${place(Math.max(grep, vector))})`,
                  }}
                />
                <span className="dot key" style={{ left: place(vector) }} title={`Vector search: ${vector}%`} />
                <span className="dot query" style={{ left: place(grep) }} title={`Grep: ${grep}%`} />
              </span>
              <span className="dot-numbers" aria-hidden="true">
                {Math.round(grep)} / {Math.round(vector)}
              </span>
            </li>
          )
        })}
      </ul>
      <figcaption>
        Accuracy in percent on 116 questions about long chat histories, grep first. The scale starts
        at {LOWEST}%.
      </figcaption>
    </DiagramFigure>
  )
}

/* MCP */

type Protocol = 'stateful' | 'stateless'

const SERVERS = ['Server A', 'Server B', 'Server C']

export function ProtocolFigure() {
  const [protocol, setProtocol] = useState<Protocol>('stateful')
  const [sent, setSent] = useState(1)
  const stateful = protocol === 'stateful'
  const target = (sent - 1) % SERVERS.length
  // The first request opened the session, and only its server remembers it.
  const accepted = !stateful || target === 0

  const reply = accepted
    ? sent === 1 && stateful
      ? 'Session opened. Only this server knows it.'
      : 'Request answered.'
    : 'Unknown session. Request refused.'

  return (
    <DiagramFigure title="One agent, three servers" example={CASES.protocol}>
      <Choice
        legend="Protocol"
        options={[
          { value: 'stateful', label: 'Before: sessions' },
          { value: 'stateless', label: 'Now: stateless' },
        ]}
        value={protocol}
        onChange={(value) => {
          setProtocol(value)
          setSent(1)
        }}
      />
      <div className="protocol">
        <div className="protocol-box part-opens">
          <h3>
            <Part topic={agentTopic(stateful)}>Agent</Part>
          </h3>
          <p>Request {sent}</p>
          <p className="soft">
            {stateful ? (sent === 1 ? 'initialize' : 'Carries a session id') : 'Carries version, client and capabilities'}
          </p>
        </div>
        <div className="protocol-link part-opens">
          <Part topic={BALANCER}>load balancer</Part>
        </div>
        <ul>
          {SERVERS.map((name, i) => {
            const state = i !== target ? '' : accepted ? 'accepted' : 'refused'
            return (
              <li key={name} className={`protocol-box part-opens ${state}`}>
                <h3>
                  <Part topic={SERVER}>{name}</Part>
                </h3>
                <p>{i === target ? reply : <span className="soft">Idle</span>}</p>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="visually-hidden" role="status">
        Request {sent} went to {SERVERS[target]}. {reply}
      </p>
      <button type="button" className="button" onClick={() => setSent(sent + 1)}>
        Send request {sent + 1}
      </button>
      <figcaption>
        The load balancer takes servers in turn. Sessions could work behind one, but only with
        sticky routing or a store that all servers share.
      </figcaption>
    </DiagramFigure>
  )
}

/* Security */

const RISKS = [
  { id: 'source', label: 'Reads content that others wrote', part: 'Web page, email or issue' },
  { id: 'data', label: 'Can see private data', part: 'Customer records, keys' },
  { id: 'sink', label: 'Can send data out', part: 'HTTP request, email, comment' },
] as const

type RiskId = (typeof RISKS)[number]['id']

export function InjectionFigure() {
  const [on, setOn] = useState<readonly RiskId[]>(['source', 'data', 'sink'])
  const [approval, setApproval] = useState(false)
  const has = (id: RiskId) => on.includes(id)
  const complete = on.length === RISKS.length

  const verdict = !has('source')
    ? 'No outsider can put instructions in front of this agent.'
    : !has('data')
      ? 'An attacker can steer the agent, but it has nothing secret to leak. It can still do damage with its other tools.'
      : !has('sink')
        ? 'An attacker can steer the agent, but the data has no way out.'
        : approval
          ? 'The hidden instruction still reaches the agent. The send stops until a person approves it.'
          : 'One hidden instruction is enough: read the data, then send it to the attacker.'

  return (
    <DiagramFigure title="When can data leak?" example={CASES.injection}>
      <fieldset className="risks">
        <legend>What the agent can do</legend>
        {RISKS.map(({ id, label }) => (
          <label key={id} className="check">
            <input
              type="checkbox"
              checked={has(id)}
              onChange={() => setOn(has(id) ? on.filter((x) => x !== id) : [...on, id])}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="check">
        <input
          type="checkbox"
          checked={approval}
          onChange={(event) => setApproval(event.currentTarget.checked)}
        />
        A person approves every send
      </label>
      <ol className="attack">
        {RISKS.map(({ id, part }) => (
          <li key={id} className={`part-opens ${has(id) ? 'open' : ''}`}>
            <Part topic={RISK_TOPICS[id]}>{part}</Part>
            {!has(id) && <span className="soft">Removed</span>}
            {id === 'sink' && has(id) && approval && <span className="soft">Waits for approval</span>}
          </li>
        ))}
      </ol>
      <p className={`leak-verdict ${complete && !approval ? 'wrong' : 'right'}`} aria-live="polite">
        <strong>{complete && !approval ? 'Data can leak.' : 'The leak is blocked.'}</strong> {verdict}
      </p>
    </DiagramFigure>
  )
}

/* Verification */

const SPEEDS = [
  { value: '1', label: 'As before' },
  { value: '2', label: '2 times' },
  { value: '4', label: '4 times' },
] as const
const MOST_CHANGES = 40

export function PipelineFigure() {
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]['value']>('4')
  const [review, setReview] = useState(12)
  const stages: [Stage, ...Stage[]] = [
    { name: 'Write', capacity: 10 * Number(speed) },
    { name: 'Review', capacity: review },
    { name: 'Test and release', capacity: 20 },
  ]
  const slowest = bottleneck(stages)
  const waiting = stages[0].capacity - slowest.capacity

  return (
    <DiagramFigure title="How many changes go live each week" example={CASES.pipeline}>
      <Choice legend="Writing speed" options={SPEEDS} value={speed} onChange={setSpeed} />
      <label className="slider">
        <span>
          Review capacity: <strong>{review} changes a week</strong>
        </span>
        <input
          type="range"
          min={6}
          max={40}
          step={2}
          value={review}
          aria-valuetext={`${review} changes a week`}
          onChange={(event) => setReview(Number(event.currentTarget.value))}
        />
      </label>
      <table className="bars">
        <caption>Changes each stage can handle per week</caption>
        <tbody>
          {stages.map((stage) => (
            <tr key={stage.name} className={`part-opens ${stage === slowest ? 'slowest' : ''}`}>
              <th scope="row">
                <Part topic={stageTopic(stage.name)}>{stage.name}</Part>
              </th>
              <td>
                <span className="bar-track">
                  <span className="bar" style={{ width: `${(stage.capacity / MOST_CHANGES) * 80}%` }} />
                  {stage.capacity}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p aria-live="polite">
        You ship <strong>{slowest.capacity} changes a week</strong>, limited by “{slowest.name}”.
        {waiting > 0 && ` ${waiting} more pile up every week.`}
      </p>
      <figcaption>Made-up team. A pipeline ships at the speed of its slowest stage.</figcaption>
    </DiagramFigure>
  )
}

/* Rules */

export function RulesFigure() {
  const [system, setSystem] = useState<System>('chat')
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  return (
    <DiagramFigure title="Which EU dates matter to you?" example={CASES.rules}>
      <Choice legend="I ship" options={SYSTEMS} value={system} onChange={setSystem} />
      <ol className="dates">
        {EU_DATES.map(({ date, duty, kind, systems }) => {
          const applies = systems.includes(system)
          return (
            <li key={duty} className={`part-opens ${applies ? 'applies' : ''}`}>
              <p>
                <Part topic={dutyTopic(date, duty, kind)}>{longDate(date)}</Part>{' '}
                <span className="soft">{date <= today ? 'In force' : 'Upcoming'}</span>
              </p>
              <p>{duty}</p>
              {applies && <span className="visually-hidden">Applies to you.</span>}
            </li>
          )
        })}
      </ol>
      <figcaption>
        EU AI Act dates after the July 2026 changes. Highlighted dates likely matter for your
        choice. This is a study aid, not legal advice.
      </figcaption>
    </DiagramFigure>
  )
}
