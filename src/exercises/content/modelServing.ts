import source from '../samples/pickReplica.ts?raw'
import { count, dollars, duration, percent } from '../numbers'
import { insideModelServing } from './inside/modelServing'
import type { DesignView, Exercise } from '../types'

const PEAK = 60
const PROMPT = 2_000
const SHARED = 0.75
const OUTPUT = 300
/** 80 layers × 8 key/value heads × 128 numbers × 2 (key and value) × 2 bytes. */
const CACHE_BYTES_PER_TOKEN = 80 * 8 * 128 * 2 * 2
const SEQUENCE_GB = ((PROMPT + OUTPUT) * CACHE_BYTES_PER_TOKEN) / 1e9
/** Four 80 GB GPUs, with a tenth kept free. */
const USABLE_GB = 4 * 80 * 0.9
const REPLICA_HOUR = 10

const PRECISION = {
  fp16: { weights: 140, base: 20, slope: 0.16, prefill: 18_000, score: 1 },
  fp8: { weights: 70, base: 14, slope: 0.14, prefill: 25_000, score: 0.995 },
  int4: { weights: 35, base: 11, slope: 0.13, prefill: 28_000, score: 0.965 },
} as const

/** Steady state of the fleet at a given request rate. */
function fleet(design: DesignView, replicas: number, rate = PEAK) {
  const key = design.is('gpus.precision', 'fp16') ? 'fp16' : design.is('gpus.precision', 'fp8') ? 'fp8' : 'int4'
  const speed = PRECISION[key]
  const guesses = design.has('speculative')
  const base = speed.base * (guesses ? 0.7 : 1)
  const slope = speed.slope * (guesses ? 1.6 : 1)

  const fits = Math.floor((USABLE_GB - speed.weights) / SEQUENCE_GB)
  const room = Math.min(design.dial('batch'), fits)
  const each = replicas > 0 ? rate / replicas : Infinity
  // Sequences in progress = arrivals × time each takes, and that time grows with the batch.
  const drag = (each * OUTPUT * slope) / 1000
  const running = drag < 1 ? (each * OUTPUT * base) / 1000 / (1 - drag) : Infinity

  const hits = !design.has('prefix') ? 0 : SHARED * (design.is('balancer.route', 'sticky') ? 0.85 : 1 / replicas)
  const toRead = PROMPT * (1 - hits)
  const busy = (each * toRead) / speed.prefill
  const overloaded = running > room || busy >= 1

  const inBatch = Math.min(running, room)
  const perToken = base + slope * inBatch
  const readMs = (toRead / speed.prefill) * 1000
  const queue = overloaded ? Infinity : (readMs / (1 - busy)) * 3 - readMs
  const batchWait = design.is('gpus.batching', 'static') ? (OUTPUT * perToken) / 2 : 0
  return { key, speed, fits, room, running, hits, busy, overloaded, perToken, readMs, queue, batchWait }
}

export const modelServing: Exercise = {
  id: 'model-serving',
  level: 'Hard',
  title: 'Serve a model on your own GPUs',
  summary: 'Run a 70-billion-parameter model for 60 requests a second, and survive losing a machine.',
  tldr: 'A GPU server is limited by two things: memory for each conversation’s KV cache, and time to read prompts. You fill it by running many requests in one batch, up to the point where everyone’s text slows down.',
  example:
    'A server holding 100 chats produces one token for each of them every 28 ms. Add 100 more, and each token takes 42 ms, but the machine writes a third more text in total.',
  facts: [
    { label: 'Model', value: '70 billion parameters, open weights, 80 layers with 8 key/value heads of 128 numbers.' },
    { label: 'Traffic', value: '60 requests a second at peak, about 65% of that on average.' },
    { label: 'Each request', value: '2,000 tokens in, of which 1,500 are the conversation so far. 300 tokens out.' },
    { label: 'Hardware', value: 'A replica is four 80 GB GPUs and costs $10 an hour.' },
  ],
  sizing: [
    {
      id: 'kv',
      prompt: 'How much KV cache does one token need, with numbers stored in 2 bytes?',
      unit: 'KB',
      answer: 328,
      tolerance: 0.04,
      working:
        '80 layers × 8 heads × 128 numbers × 2 (a key and a value) × 2 bytes = 327,680 bytes. A 2,300-token request holds 0.75 GB until it finishes.',
    },
    {
      id: 'fit',
      prompt: 'In 8-bit, the weights take 70 GB and 288 GB of a replica is usable. How many requests fit in memory?',
      unit: 'requests',
      answer: 289,
      tolerance: 0.05,
      working: '(288 − 70) ÷ 0.754 GB = 289. In 16-bit the weights take 140 GB, and only 196 fit.',
    },
    {
      id: 'running',
      prompt: 'Each request takes about 8.5 seconds. How many are in progress across the fleet at peak?',
      unit: 'requests',
      answer: 510,
      tolerance: 0.05,
      working: 'Little’s law again: 60 a second × 8.5 seconds = 510.',
    },
  ],
  parts: [
    {
      id: 'clients',
      name: 'Your products',
      at: [0, 1],
      fixed: true,
      tldr: 'The services that send prompts.',
      example: 'Chat, search and a nightly job, all through one endpoint.',
      tradeoff: 'Give each its own quota, or the nightly job will slow down the chat.',
    },
    {
      id: 'balancer',
      name: 'Load balancer',
      at: [2, 1],
      fixed: true,
      tldr: 'Chooses a replica for each request.',
      example: 'Sending a conversation back to the same replica finds its cache still there.',
      tradeoff: 'Too strict, and one replica gets hot. Allow it to move on when a replica is busy.',
      settings: [
        {
          id: 'route',
          label: 'Send each request to',
          options: [
            { id: 'robin', label: 'The next replica' },
            { id: 'sticky', label: 'The one holding its cache' },
          ],
        },
      ],
    },
    {
      id: 'gpus',
      name: 'GPU replicas',
      at: [3, 1],
      fixed: true,
      tldr: 'Copies of the model, each split over four GPUs, running many requests at once.',
      example: 'With continuous batching, a finished request leaves and a new one joins at the next token.',
      tradeoff: 'Lower precision is faster and leaves more memory for requests, until answers get worse.',
      settings: [
        {
          id: 'precision',
          label: 'Weights',
          options: [
            { id: 'fp16', label: '16-bit' },
            { id: 'fp8', label: '8-bit' },
            { id: 'int4', label: '4-bit' },
          ],
        },
        {
          id: 'batching',
          label: 'Batching',
          options: [
            { id: 'static', label: 'Fixed groups' },
            { id: 'continuous', label: 'Continuous' },
            { id: 'chunked', label: 'Continuous, prompts in chunks' },
          ],
        },
      ],
    },
    {
      id: 'admission',
      name: 'Admission control',
      at: [1, 1],
      tldr: 'Turns requests away early when the fleet is full.',
      example: 'The queue is over 2 seconds long, so batch jobs get “retry later” and chats still get in.',
      tradeoff: 'Refusing 10% keeps your promise to 90%. Accepting everyone breaks it for all.',
    },
    {
      id: 'prefix',
      name: 'Prefix cache',
      at: [4, 1],
      tldr: 'Keeps the KV cache of recent conversations, so the next turn doesn’t read them again.',
      example: '1,500 of 2,000 prompt tokens are the earlier conversation. Skip them.',
      tradeoff: 'It only helps when the request reaches the replica that has it.',
    },
    {
      id: 'autoscaler',
      name: 'Autoscaler',
      at: [3, 0],
      tldr: 'Adds replicas when load grows and removes them at night.',
      example: 'More than 1 second of queue for a minute: add two replicas.',
      tradeoff: 'The signal matters. GPU utilisation shows 100% with one request or two hundred.',
      settings: [
        {
          id: 'signal',
          label: 'Scale on',
          options: [
            { id: 'gpu', label: 'GPU utilisation' },
            { id: 'queue', label: 'Queue time and KV cache use' },
          ],
        },
      ],
    },
    {
      id: 'warm',
      name: 'Weights on local disk',
      at: [4, 0],
      tldr: 'Keeps the 70 GB of weights on standby machines, ready to load.',
      example: 'A new replica is ready in 1 minute, instead of 12 spent downloading.',
      tradeoff: 'You pay for a few machines that mostly wait.',
    },
    {
      id: 'canary',
      name: 'Canary with evals',
      at: [3, 2],
      tldr: 'Sends 2% of traffic to a new version and scores it before the rest follows.',
      example: 'Compare answers, speed and memory of the new build with the old one.',
      tradeoff: 'It needs a spare replica, and an eval set that notices what matters.',
    },
    {
      id: 'speculative',
      name: 'Speculative decoding',
      at: [4, 2],
      tldr: 'A small model guesses a few tokens ahead, and the large one checks them in one go.',
      example: 'It guesses “of the United”, two tokens are right, and two steps are saved.',
      tradeoff: 'Wrong guesses waste compute. That is free on an idle GPU and expensive on a full one.',
    },
    {
      id: 'cache',
      name: 'Response cache',
      at: [2, 0],
      tldr: 'Stores finished answers for repeated prompts.',
      example: 'Helps when thousands send the same text. Conversations almost never repeat.',
      tradeoff: 'One more system to run, for a hit rate near zero here.',
    },
  ],
  inside: insideModelServing,
  wires: [
    { from: 'clients', to: 'admission' },
    { from: 'admission', to: 'balancer' },
    { from: 'clients', to: 'balancer', unless: ['admission'] },
    { from: 'balancer', to: 'gpus' },
    { from: 'balancer', to: 'cache' },
    { from: 'gpus', to: 'prefix' },
    { from: 'autoscaler', to: 'gpus', background: true },
    { from: 'warm', to: 'gpus', background: true },
    { from: 'canary', to: 'gpus', background: true },
    { from: 'gpus', to: 'speculative' },
  ],
  dials: [
    { id: 'replicas', part: 'gpus', label: 'Replicas at peak', min: 1, max: 12, step: 1, start: 3 },
    { id: 'batch', part: 'gpus', label: 'Most requests in one batch', min: 8, max: 256, step: 8, start: 32 },
  ],
  evaluate(design) {
    const replicas = design.dial('replicas')
    const now = fleet(design, replicas)
    const oneDown = fleet(design, replicas - 1)
    const wait = 50 + now.queue + now.readMs + now.batchWait
    const hourly =
      replicas * REPLICA_HOUR * (design.has('autoscaler') ? 0.65 : 1) + (design.has('warm') ? 1 : 0)
    const why =
      now.busy >= 1
        ? `Reading prompts alone needs ${percent(now.busy)} of each replica’s time, so the queue never ends.`
        : now.overloaded
          ? `Each replica would need ${now.running === Infinity ? 'an endless number of' : Math.ceil(now.running)} requests in progress and has room for ${now.room}, so the queue never ends.`
          : undefined

    return {
      trace: {
        title: 'One slow request, among the slowest 5%',
        spans: [
          ...(design.has('admission') ? [{ part: 'admission', label: 'Check for room', ms: 5 }] : []),
          { part: 'balancer', label: 'Pick a replica', ms: 10 },
          { part: 'gpus', label: 'Wait in the queue', ms: Math.min(now.queue + now.batchWait, 30_000) },
          ...(now.hits > 0 ? [{ part: 'prefix', label: `Reuse ${count(now.hits * PROMPT)} tokens`, ms: 5 }] : []),
          { part: 'gpus', label: 'Read the prompt', ms: now.readMs },
          { part: 'gpus', label: 'Write 300 tokens', ms: now.perToken * OUTPUT },
        ],
        readableAfter: 3 + (design.has('admission') ? 1 : 0) + (now.hits > 0 ? 1 : 0),
      },
      metrics: [
        {
          id: 'wait',
          label: 'Wait for the first token',
          shown: wait === Infinity ? 'Growing' : duration(wait),
          target: 'under 600 ms',
          ok: wait < 600,
          how:
            why ??
            `Reading takes ${duration(now.readMs)} and replicas spend ${percent(now.busy)} of their time on it. The slowest 5% wait about 3 times the average.${now.batchWait > 0 ? ' With fixed groups, a request also waits for the group before it.' : ''}`,
        },
        {
          id: 'speed',
          label: 'Time per token',
          shown: `${Math.round(now.perToken)} ms`,
          target: 'under 40 ms',
          ok: now.perToken < 40,
          how: `About ${Math.round(Math.min(now.running, now.room))} requests share each replica. A step takes a fixed time plus a little for each of them.`,
        },
        {
          id: 'spare',
          label: 'With one replica down',
          shown: oneDown.overloaded ? 'Overloaded' : `${Math.round(oneDown.perToken)} ms per token`,
          target: 'still under 40 ms',
          ok: !oneDown.overloaded && oneDown.perToken < 40,
          how: oneDown.overloaded
            ? `The other ${replicas - 1} can’t absorb the load. ${now.fits < design.dial('batch') ? `Memory allows ${now.fits} requests each.` : `You allow ${design.dial('batch')} requests in a batch.`}`
            : `The other ${replicas - 1} would hold about ${Math.round(oneDown.running)} requests each. Memory allows ${now.fits}.`,
        },
        {
          id: 'cost',
          label: 'Average cost an hour',
          shown: dollars(hourly),
          target: 'under $35',
          ok: hourly < 35,
          how: `${replicas} replicas at $${REPLICA_HOUR}${design.has('autoscaler') ? ', running 65% of the time on average because the fleet shrinks off-peak' : ', running day and night'}.${design.has('warm') ? ' Standby disks add $1.' : ''}`,
        },
        {
          id: 'quality',
          label: 'Eval score against 16-bit',
          shown: percent(now.speed.score, 1),
          target: 'at least 99%',
          ok: now.speed.score >= 0.99,
          how: 'Rounding the weights loses a little. 8-bit is usually hard to tell apart, and 4-bit shows on long reasoning. Measure it on your own tasks.',
        },
      ],
    }
  },
  incidents: [
    {
      id: 'launch',
      title: 'Marketing sends the email early',
      story: 'Traffic triples in one minute.',
      hint: 'New GPUs take at least a minute. What happens to requests until then?',
      run: (design) =>
        design.has('admission')
          ? { ok: true, at: 'admission', text: 'Requests beyond capacity are told to retry, batch jobs first. Those that get in are as fast as always.' }
          : { ok: false, at: 'gpus', text: 'Everything is accepted. The queue passes the 30-second timeout, so replicas work on answers nobody is waiting for.' },
    },
    {
      id: 'morning',
      title: 'Monday, nine o’clock',
      story: 'Load climbs from a quarter to full within 10 minutes.',
      hint: 'Two things must be right: what the autoscaler watches, and how fast a new replica is ready.',
      run: (design) =>
        !design.has('autoscaler')
          ? { ok: true, at: 'gpus', text: 'The full fleet was running all night, so nothing happens. You paid for that.' }
          : !design.is('autoscaler.signal', 'queue')
            ? { ok: false, at: 'autoscaler', text: 'GPU utilisation reads 100%, as it did at 3 in the morning. The autoscaler can’t tell busy from full.' }
            : design.has('warm')
              ? { ok: true, at: 'warm', text: 'Queue time rises, replicas are added, and each is ready within a minute.' }
              : { ok: false, at: 'autoscaler', text: 'It reacts at once, and then every new replica downloads 70 GB for 12 minutes. By then the peak has been and gone.' },
    },
    {
      id: 'long',
      title: 'Someone pastes a whole book',
      story: 'One request arrives with a 100,000-token prompt.',
      hint: 'Reading it takes seconds. What do the other hundred requests on that replica do meanwhile?',
      run: (design) =>
        design.is('gpus.batching', 'chunked')
          ? { ok: true, at: 'gpus', text: 'It is read in chunks of 512 tokens, between the others’ tokens. They slow down slightly, and the book waits longest.' }
          : { ok: false, at: 'gpus', text: 'The replica reads the book in one go. A hundred answers freeze in mid-sentence for four seconds or more.' },
    },
    {
      id: 'build',
      title: 'A faster build ships',
      story: 'The new build of the inference engine is 15% faster. It also breaks JSON output for one prompt in fifty.',
      hint: 'Speed graphs will look great. What would show the damage before all users see it?',
      run: (design) =>
        design.has('canary')
          ? { ok: true, at: 'canary', text: 'At 2% of traffic the format score drops. The rollout stops by itself.' }
          : { ok: false, at: 'gpus', text: 'It reaches every replica in ten minutes. The dashboards are green, and the products using JSON are not.' },
    },
  ],
  review: [
    {
      id: 'memory',
      prompt: 'What usually limits how many requests one replica can run at once?',
      options: [
        { text: 'Memory for the KV cache, which grows with every token in progress.', why: 'The weights are a fixed cost. Each request adds hundreds of megabytes until it finishes.' },
        { text: 'The size of the weights, which are loaded once per request.', why: 'All requests share one copy of the weights.' },
        { text: 'Network bandwidth for the streamed text.', why: 'Text is tiny: a few bytes per token.' },
      ],
      answer: 0,
      step: 'size',
    },
    {
      id: 'robin',
      prompt: 'You add a prefix cache behind a load balancer that takes turns. With 5 replicas, what happens?',
      options: [
        { text: 'The cache works as well as with one replica.', why: 'Each replica has its own. A conversation’s next turn has a 1 in 5 chance of landing on the right one.' },
        { text: 'Only about 1 request in 5 finds its conversation, and it gets worse as you add replicas.', why: 'Caching and routing are one design decision. The balancer has to know where the cache is.' },
        { text: 'Answers get mixed up between conversations.', why: 'The cache matches exact tokens, so a miss is slow but never wrong.' },
      ],
      answer: 1,
      step: 'build',
    },
    {
      id: 'load',
      prompt: 'One of 4 replicas fails. Why can the time per token rise by more than a third?',
      options: [
        { text: 'The remaining replicas have to reload the weights.', why: 'They have the weights already, and keep running.' },
        { text: 'Larger batches make each request slower, so more of them are in progress, so batches grow again.', why: 'Load feeds on itself near the limit. That is why the spare replica matters more than the average suggests.' },
        { text: 'The load balancer adds latency.', why: 'It adds milliseconds, and not per token.' },
      ],
      answer: 1,
      step: 'build',
    },
  ],
  reference: {
    parts: ['clients', 'balancer', 'gpus', 'admission', 'prefix', 'autoscaler', 'warm', 'canary'],
    settings: { 'balancer.route': 'sticky', 'gpus.precision': 'fp8', 'gpus.batching': 'chunked', 'autoscaler.signal': 'queue' },
    dials: { replicas: 5, batch: 192 },
  },
  reasons: [
    { title: '8-bit weights', text: 'They halve the memory for weights and speed up every step, for half a point on the evals. That is what lets five replicas do the work of seven.' },
    { title: 'Five replicas, for a load that fits on four', text: 'The fifth is there for the day one fails. It also keeps normal days fast.' },
    { title: 'Up to 192 in a batch', text: 'Normally about 100 run at once. The limit leaves room for a failure, and stays below what memory allows.' },
    { title: 'Prefix cache with sticky routing', text: 'Together they remove almost two thirds of the prompt reading. Either one alone does little.' },
  ],
  atTenTimes: [
    'Split reading and writing onto separate machines, because they need different hardware and disturb each other.',
    'Move KV cache that isn’t in use to CPU memory or disk, so that conversations survive longer pauses.',
    'Compare with a hosted API every quarter. Your own GPUs pay off only while they are busy.',
  ],
  code: {
    file: 'pickReplica.ts',
    intro: 'Routing that finds the cache again, moves on when a replica is hot, and barely reshuffles when one leaves.',
    source,
  },
  sources: [
    { title: 'Efficient memory management for LLM serving with PagedAttention', url: 'https://arxiv.org/pdf/2309.06180' },
    { title: 'vLLM: easy, fast and cheap LLM serving', url: 'https://vllm.ai/blog/2023-06-20-vllm' },
  ],
  video: {
    id: '5ZlavKF_98U',
    title: 'Fast LLM Serving with vLLM and PagedAttention',
    by: 'Anyscale',
    why: 'The authors of vLLM on why KV cache memory is the bottleneck, and how paging fixes it.',
  },
}
