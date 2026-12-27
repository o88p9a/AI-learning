import type { DrillTopic } from '../../components/drill/DrillDown'
import { FlowDiagram } from '../../components/FlowDiagram'
import { percent } from '../../lessons/attention/format'
import { CHECKED } from '../data'
import { monthsBefore, relativeBill, type LayerKind } from '../model'
import { CASES } from './cases'
import { step } from './flow'
import { MemoryFigure, ReaderFigure, TurnFigure } from './widgets'

/* Price */

const CACHING = (
  <>
    <p>
      Providers can keep the KV cache of a prompt that starts the same way as a recent one. Reading
      cached tokens costs a fraction of the normal input price.
    </p>
    <FlowDiagram
      title="Order the prompt so that the cache survives"
      example={CASES.cacheOrder}
      steps={[
        step('stable', 'Tools and system prompt', 'Never change during a run, so they come first.'),
        step('history', 'Conversation', 'Only grows at the end. Editing an early message invalidates everything after it.'),
        step('new', 'New message', 'The only part that must be computed from scratch.'),
      ]}
    />
  </>
)

export function priceTopic(work: number, quarter: number, format: (value: number) => string): DrillTopic {
  const price = relativeBill(1, quarter)
  const bill = relativeBill(work, quarter)
  return {
    title: quarter === 0 ? 'The bill today' : `The bill after ${quarter} ${quarter === 1 ? 'quarter' : 'quarters'}`,
    content: (
      <>
        <p className="equation">
          {work}× the work, at {percent(price)} of the price = <strong>{format(bill)}</strong> today’s
          bill
        </p>
        <p>
          The price keeps 53% of its value each quarter
          {quarter > 1 ? `, ${quarter} times in a row` : ''}. The work depends on you. For agents it
          grows fast, because each turn sends the whole conversation again.
        </p>
        <TurnFigure />
        <FlowDiagram
          title="Where to cut the bill"
          example={CASES.cut}
          steps={[
            step('cache', 'Cache', 'Keep the start of the prompt unchanged, so that it is not computed again.', CACHING),
            step('trim', 'Trim', 'Return short tool results, and summarize old turns when they no longer matter.'),
            step(
              'route',
              'Route',
              'Send easy requests to a small model with low effort.',
              <p>
                You need a test set to know what “easy” is. Run both models on it, and move a type of
                request only when the smaller one passes.
              </p>,
            ),
            step('stop', 'Stop', 'Set a limit on turns and tokens per task. An agent that is stuck can spend without end.'),
          ]}
        />
      </>
    ),
  }
}

/* Attention */

const CARRY = (
  <FlowDiagram
    title="How a distant fact still arrives"
    example={CASES.distant}
    steps={[
      step('full', 'Full layer', '“code” at the end reads “4417” at the start and copies it into its own vector.'),
      step('stream', 'Stream', 'The vector keeps that information for all later layers.'),
      step('window', 'Windowed layers', 'Nearby tokens can now read it from “code”, without looking far back.'),
      step('next', 'Next token', 'The model can answer 4417.'),
    ]}
  />
)

const OTHERS = (
  <FlowDiagram
    title="Three ways to attend to less"
    example={CASES.waysToAttend}
    steps={[
      [
        step('window', 'Window', 'Read only the most recent tokens. Simple and fast, but blind beyond the edge. Gemma 3 does this in most layers.'),
        step('pick', 'Pick', 'A small network chooses which earlier tokens are worth reading. DeepSeek V3.2 does this.'),
        step('summary', 'Summarize', 'Keep a running state of fixed size instead of every key and value. Qwen3-Next and Nemotron 3 use such layers.'),
      ],
      step('mix', 'Mix with full layers', 'A running summary is weak at exact recall, so most designs keep some layers that can look anywhere.'),
    ]}
  />
)

export function layerTopic(kind: LayerKind, index: number): DrillTopic {
  return {
    title: `Layer ${index + 1}: ${kind === 'full' ? 'full attention' : 'windowed attention'}`,
    content: (
      <>
        <p>
          {kind === 'full'
            ? 'Every token reads all tokens before it. To allow that, the layer keeps a key and a value for the whole context.'
            : 'Every token reads only the last few. Older keys and values can be dropped, so the cache of this layer stops growing.'}
        </p>
        <ReaderFigure kind={kind} />
        {CARRY}
        {OTHERS}
      </>
    ),
  }
}

/* Open models */

const HOSTING = (
  <FlowDiagram
    title="Running an open model yourself"
    example={CASES.hosting}
    steps={[
      step('choose', 'Choose', 'Compare on your own tasks. Read the license too, because “open” does not always allow commercial use.'),
      step('shrink', 'Quantize', 'Store each weight in fewer bits, so that the model fits.', <MemoryFigure />),
      step(
        'serve',
        'Serve',
        'A server such as vLLM runs many requests at once and usually offers an OpenAI-style API.',
        <p>
          Batching is what makes a GPU pay off. One user leaves it mostly idle, while many share the
          cost of the same weights. That is why hosted APIs are hard to beat at low volume.
        </p>,
      ),
      step('watch', 'Operate', 'Watch memory, queue times and quality, and test again before every upgrade.'),
    ]}
  />
)

const LAG_TEXT: readonly string[] = [
  'These have hundreds of billions of parameters and need a server with several GPUs. Open means that you can choose who runs them, including many hosting companies.',
  'Coding and reasoning depend on skills more than on stored facts, and skills fit into fewer parameters. This is where small models are most useful.',
  'The average over all of Epoch’s benchmarks. It hides that small models are strong at some things and weak at others.',
  'Facts are stored in the weights, so a model with fewer weights knows fewer of them. It may also invent an answer. Give it a search tool instead of expecting it to remember.',
]

export function lagTopic(name: string, index: number, months: number): DrillTopic {
  return {
    title: name,
    content: (
      <>
        <p>
          On these tasks it performs like the best closed model of about{' '}
          <strong>{monthsBefore(CHECKED, months)}</strong>.
        </p>
        <p>{LAG_TEXT[index]}</p>
        <FlowDiagram
          title="Should you run an open model?"
          example={CASES.shouldYou}
          steps={[
            step('data', 'May the data leave?', 'If not, open weights on your own machines may be the only option.'),
            step('good', 'Is it good enough?', 'Test it on your own examples. If it fails, stop here.'),
            step('volume', 'Is volume steady?', 'Rented GPUs cost the same when idle. Uneven traffic favors an API that bills per token.'),
            step('run', 'Run it', 'If you got this far, plan for the work of hosting.', HOSTING),
          ]}
        />
      </>
    ),
  }
}
