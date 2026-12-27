import { useEffect, useState } from 'react'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { Stepper } from '../../../components/diagrams/Stepper'
import { usePlayer } from '../../../components/diagrams/usePlayer'
import { runAgent, type Message, type ToolCall } from '../examples/loop'
import { Choice, Slider } from '../ui'
import { CASES } from './cases'

interface Scenario {
  id: string
  name: string
  /** What the model says on each turn. The last one repeats. */
  turns: readonly { text: string; calls: readonly Omit<ToolCall, 'id'>[] }[]
  results: Record<string, { text: string; isError: boolean }>
}

const order = { name: 'get_order', input: { order_id: '1042' } }
const refund = { name: 'refund', input: { order_id: '1042', amount: 49 } }
const track = { name: 'track_parcel', input: { order_id: '1042' } }

const SCENARIOS: readonly Scenario[] = [
  {
    id: 'simple',
    name: 'It works',
    turns: [
      { text: 'I need the order first.', calls: [order] },
      { text: 'Delivered and under the limit, so I can refund it.', calls: [refund] },
      { text: 'I refunded €49 for order 1042. It arrives in 3 to 5 days.', calls: [] },
    ],
    results: {
      get_order: { text: 'Delivered yesterday, €49', isError: false },
      refund: { text: 'Refund r_88 created', isError: false },
    },
  },
  {
    id: 'error',
    name: 'A tool fails',
    turns: [
      { text: 'I need the order first.', calls: [order] },
      {
        text: 'I will refund the full amount.',
        calls: [{ ...refund, input: { order_id: '1042', amount: 59 } }],
      },
      { text: 'The limit is what was paid, €49. I will correct it.', calls: [refund] },
      { text: 'I refunded €49 for order 1042.', calls: [] },
    ],
    results: {
      get_order: {
        text: 'Delivered yesterday, €49 plus €10 shipping, shipping already refunded',
        isError: false,
      },
      'refund:59': { text: 'Amount 59 is more than the 49 euros still refundable.', isError: true },
      refund: { text: 'Refund r_88 created', isError: false },
    },
  },
  {
    id: 'stuck',
    name: 'It gets stuck',
    turns: [{ text: 'Let me check where the parcel is.', calls: [track] }],
    results: { track_parcel: { text: 'Carrier did not respond. Try again.', isError: true } },
  },
]

async function play(scenario: Scenario, limit: number) {
  let turn = 0
  return runAgent(
    'Order 1042 arrived broken. Sort it out.',
    async () => {
      const { text, calls } = scenario.turns[Math.min(turn, scenario.turns.length - 1)] ?? {
        text: '',
        calls: [],
      }
      turn += 1
      return { text, calls: calls.map((call, i) => ({ ...call, id: `${turn}-${i}` })) }
    },
    async (call) => {
      const { amount } = call.input as { amount?: number }
      return (
        scenario.results[`${call.name}:${amount}`] ??
        scenario.results[call.name] ?? { text: 'Unknown tool', isError: true }
      )
    },
    limit,
  )
}

function Line({ message }: { message: Message }) {
  if (message.role === 'user') {
    return (
      <>
        <strong>Customer</strong> {message.text}
      </>
    )
  }
  if (message.role === 'tool') {
    return (
      <>
        <strong>{message.isError ? 'Tool error' : 'Tool result'}</strong> {message.text}
      </>
    )
  }
  return (
    <>
      <strong>Model</strong> {message.text}
      {message.calls.map((call) => (
        <div key={call.id}>
          <code>
            {call.name}({JSON.stringify(call.input)})
          </code>
        </div>
      ))}
    </>
  )
}

const ROLE_NAMES = { user: 'Customer', assistant: 'Model', tool: 'Tool result' }
const ACTOR = { user: 'person', assistant: 'model', tool: 'world' }

/** Runs the lesson's own loop with a model that follows a script. */
export function RunSimulator() {
  const [id, setId] = useState('simple')
  const [limit, setLimit] = useState(5)
  const [run, setRun] = useState<Awaited<ReturnType<typeof runAgent>>>()

  useEffect(() => {
    const scenario = SCENARIOS.find((s) => s.id === id)
    if (!scenario) return
    let current = true
    void play(scenario, limit).then((result) => {
      if (current) setRun(result)
    })
    return () => {
      current = false
    }
  }, [id, limit])

  const messages = run?.messages ?? []
  const player = usePlayer(messages.length ? messages.map((message) => message.text) : [''])
  const { index } = player
  const shown = messages.slice(0, index + 1)
  const calls = shown.filter((message) => message.role === 'assistant').length
  const ended = shown.length > 0 && index >= messages.length - 1
  // Each model call reads everything before it.
  const read = shown.reduce((sum, message, i) => sum + (message.role === 'assistant' ? i : 0), 0)

  return (
    <DiagramFigure title="Step through a run" example={CASES.run}>
      <Choice
        legend="What happens"
        options={SCENARIOS}
        value={id}
        onChange={(value) => {
          setId(value)
          player.go(0)
        }}
      />
      <Slider
        label={`Turn limit: ${limit}`}
        min={1}
        max={8}
        value={limit}
        onChange={(value) => {
          setLimit(value)
          player.go(0)
        }}
      />
      <Stepper player={player} titles={messages.map(({ role }) => ROLE_NAMES[role])} />
      <p role="status">
        {ended
          ? run?.status === 'done'
            ? 'Done: the model replied without asking for a tool.'
            : 'Out of turns: your code stopped the loop. The task is not finished.'
          : `Model calls: ${calls}. Messages read by the model so far: ${read}.`}
      </p>
      <ol className="transcript">
        {shown.map((message, i) => (
          <li key={i} className={`actor-${ACTOR[message.role]} ${i === index ? 'latest' : ''}`}>
            <Line message={message} />
          </li>
        ))}
      </ol>
    </DiagramFigure>
  )
}

const QUESTIONS = [
  {
    ask: 'Could you write the steps down in advance?',
    help: 'If a flowchart covers nearly every case, you already have the solution.',
    stopOn: true,
    verdict: 'Build a workflow',
    why: 'Fixed steps are cheaper, faster and easier to test. Put a model only in the steps that need one.',
  },
  {
    ask: 'Can you check the result, by tests, a rule or a quick look?',
    help: 'An agent that cannot tell right from wrong will be confidently wrong.',
    stopOn: false,
    verdict: 'Build the check first',
    why: 'Without one, neither you nor the agent knows when it is finished. Use a model as an assistant to a person until you have it.',
  },
  {
    ask: 'Can a mistake be undone?',
    help: 'A bad draft can be deleted. A sent payment cannot.',
    stopOn: false,
    verdict: 'Use an agent with approvals',
    why: 'Let it read and prepare on its own, and ask a person before any step that cannot be undone.',
  },
  {
    ask: 'Is the task worth several times the cost of a chat reply?',
    help: 'Anthropic measured its agents at about 4 times the tokens of a chat.',
    stopOn: false,
    verdict: 'Use a single model call',
    why: 'Look up the data yourself, put it in the prompt and ask once. This solves more than people expect.',
  },
]

/** Four questions, in the order that rules out an agent fastest. */
export function DecisionWalk() {
  const [index, setIndex] = useState(0)
  const [stopped, setStopped] = useState(false)
  const question = QUESTIONS[index]

  const reply = (yes: boolean) => {
    if (yes === question?.stopOn) setStopped(true)
    else setIndex(index + 1)
  }

  return (
    <DiagramFigure title="Does your task need an agent?" example={CASES.decide}>
      <p>Think of something you would like to automate, then answer for that task.</p>
      <div role="status" className={`verdict ${question ? '' : 'good'}`}>
        {!question ? (
          <>
            <strong>Build an agent</strong>
            <p>
              The path is unknown, results can be checked, mistakes can be undone and the task is
              worth it. Coding with a test suite fits all four, which is why agents took off there.
            </p>
          </>
        ) : stopped ? (
          <>
            <strong>{question.verdict}</strong>
            <p>{question.why}</p>
          </>
        ) : (
          <>
            <strong>{question.ask}</strong>
            <p>{question.help}</p>
          </>
        )}
      </div>
      <div className="row">
        {question && !stopped ? (
          <>
            <button type="button" className="button" onClick={() => reply(true)}>
              Yes
            </button>
            <button type="button" className="button" onClick={() => reply(false)}>
              No
            </button>
          </>
        ) : (
          <button
            type="button"
            className="button quiet"
            onClick={() => {
              setIndex(0)
              setStopped(false)
            }}
          >
            Try another task
          </button>
        )}
      </div>
    </DiagramFigure>
  )
}
