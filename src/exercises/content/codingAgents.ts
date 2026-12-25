import source from '../samples/runAgent.ts?raw'
import { CACHE_READ, CACHE_WRITE, count, dollars, duration, percent, PRICES } from '../numbers'
import { insideCodingAgents } from './inside/codingAgents'
import type { Exercise } from '../types'

const CALLS = 120
const START = 12_000
const GROWTH = 1_500
const SUMMARY = 6_000
const RUNS = 2_000
/** Runs that start while one used sandbox is being replaced: 7.5 a minute for 1.5 minutes. */
const STARTS_DURING_REFILL = 11.25

/** Adds up a whole run, call by call. */
export function runTokens(compactAt: number) {
  let context = START
  let fresh = START
  let input = 0
  let written = 0
  let peak = 0
  for (let call = 0; call < CALLS; call++) {
    input += context
    written += fresh
    peak = Math.max(peak, context)
    context += GROWTH
    fresh = GROWTH
    if (context > compactAt) {
      // The history is replaced by a summary, so the cached copy no longer matches.
      context = START + SUMMARY
      fresh = context
    }
  }
  return { input, written, peak }
}

/** Chance that a Poisson count with this mean is at most `limit`. */
export function poissonAtMost(limit: number, mean: number): number {
  let term = Math.exp(-mean)
  let sum = term
  for (let i = 1; i <= limit; i++) {
    term *= mean / i
    sum += term
  }
  return sum
}

export const codingAgents: Exercise = {
  id: 'coding-agents',
  level: 'Hard',
  title: 'Coding agent platform',
  summary: 'Give an agent an issue and get back a tested pull request, for many customers at once.',
  tldr: 'A coding agent runs for many minutes and executes code that nobody has read. You need a safe place to run it, a record that survives crashes, and a way to keep the context small enough to afford.',
  example:
    '“Fix the login redirect.” The agent gets a fresh virtual machine with the repository, edits, runs the tests, reads the failure, edits again, and opens a pull request.',
  facts: [
    { label: 'Traffic', value: '2,000 runs a day of 20 minutes each. Up to 150 at once, which is 7.5 new runs a minute.' },
    { label: 'Each run', value: '120 model calls. The context starts at 12,000 tokens and grows by 1,500 with each call.' },
    { label: 'Window', value: 'The model accepts at most 200,000 tokens.' },
    { label: 'Trust', value: 'Customers’ code, their dependencies and the text of an issue can all be hostile.' },
  ],
  sizing: [
    {
      id: 'context',
      prompt: 'How large is the context at the end of a run, if you never shorten it?',
      unit: 'tokens',
      answer: 190500,
      tolerance: 0.03,
      working: '12,000 + 119 × 1,500 = 190,500. It barely fits, and a slightly longer run fails.',
    },
    {
      id: 'total',
      prompt: 'How many input tokens do all 120 calls send together?',
      unit: 'million',
      answer: 12.15,
      tolerance: 0.05,
      working:
        '120 × 12,000 + 1,500 × (0 + 1 + … + 119) = 1.44 + 10.71 = 12.15 million. At $3 per million that is $36 a run, almost all of it for text the model has read before.',
    },
  ],
  parts: [
    {
      id: 'api',
      name: 'Task API',
      at: [0, 1],
      fixed: true,
      tldr: 'Takes an issue and reports progress.',
      example: 'POST /runs returns an id. The page follows the run through a stream of events.',
      tradeoff: 'People close the tab. The run must not depend on the connection.',
    },
    {
      id: 'orchestrator',
      name: 'Agent loop',
      at: [2, 1],
      fixed: true,
      tldr: 'Asks the model for the next step, has the sandbox run it, and repeats.',
      example: 'Model: “run npm test”. Sandbox: “2 failed”. Model: “open login.ts”.',
      tradeoff: 'Keep it outside the sandbox. Code the agent runs must not be able to change the loop.',
    },
    {
      id: 'model',
      name: 'Model',
      at: [2, 0],
      fixed: true,
      tldr: 'Reads the whole context at every step and picks the next action.',
      example: 'With caching, the 90,000 tokens it saw a moment ago cost a tenth.',
      tradeoff: 'Caching needs an unchanged beginning. Editing old messages throws it away.',
      settings: [
        {
          id: 'tier',
          label: 'Size',
          options: [
            { id: 'small', label: 'Small' },
            { id: 'large', label: 'Large' },
          ],
        },
        {
          id: 'cache',
          label: 'Repeated part of the prompt',
          options: [
            { id: 'off', label: 'Not cached' },
            { id: 'on', label: 'Cached' },
          ],
        },
      ],
    },
    {
      id: 'sandbox',
      name: 'Sandbox',
      at: [3, 1],
      fixed: true,
      tldr: 'A disposable machine where the agent’s commands run.',
      example: 'One run, one sandbox, deleted afterwards.',
      tradeoff: 'Containers share the host’s kernel, so one kernel bug opens every customer. A micro VM has its own.',
      settings: [
        {
          id: 'isolation',
          label: 'Isolation',
          options: [
            { id: 'container', label: 'Container' },
            { id: 'vm', label: 'Micro VM' },
          ],
        },
      ],
    },
    {
      id: 'git',
      name: 'Git host',
      at: [4, 2],
      fixed: true,
      tldr: 'Where the repository lives and the pull request goes.',
      example: 'The agent pushes a branch. A person merges it.',
      tradeoff: 'A token that can push to one branch is worth stealing. One that can push anywhere is a disaster.',
    },
    {
      id: 'scheduler',
      name: 'Fair queue with budgets',
      at: [1, 1],
      tldr: 'Shares capacity between customers and stops runs that cost too much.',
      example: 'Each customer gets up to 20 runs at once. Any run ends at $10.',
      tradeoff: 'Someone with 500 tasks waits longer. Everyone else doesn’t.',
    },
    {
      id: 'proxy',
      name: 'Network proxy',
      at: [4, 1],
      tldr: 'The sandbox’s only way out. It allows known hosts and adds credentials on the way.',
      example: 'git push works, but the token is added by the proxy. The sandbox never sees it.',
      tradeoff: 'Builds fail when a host is missing from the list, so make the error say so.',
    },
    {
      id: 'log',
      name: 'Event log',
      at: [2, 2],
      tldr: 'Every message, command and result, saved as it happens. The run is the log.',
      example: 'A server dies at step 73. Another reads the log and does step 74.',
      tradeoff: 'A command that was cut off may or may not have run. Tell the model instead of repeating it.',
    },
    {
      id: 'compaction',
      name: 'Context compaction',
      at: [1, 0],
      tldr: 'Replaces old steps with a summary when the context gets long.',
      example: '“Tried X, failed because of Y. Changed login.ts and auth.ts. Next: update the tests.”',
      tradeoff: 'Each summary loses details and resets the prompt cache, so don’t do it often.',
    },
    {
      id: 'warm',
      name: 'Warm pool',
      at: [4, 0],
      tldr: 'Sandboxes started in advance, waiting for a run.',
      example: 'Cloning and installing takes 90 seconds. A warm one is ready in 2.',
      tradeoff: 'Too few and people wait, too many and you pay for idle machines.',
    },
    {
      id: 'tests',
      name: 'Test gate',
      at: [3, 2],
      tldr: 'Runs the project’s tests outside the agent’s control before a run may finish.',
      example: 'The agent says “done”. The gate says “2 failed”, and the run continues.',
      tradeoff: 'Agents sometimes edit the test instead of the code. Show test changes separately.',
    },
    {
      id: 'evals',
      name: 'Replayed tasks',
      at: [1, 2],
      tldr: 'Old issues with known fixes, run again before each change to the prompt, tools or model.',
      example: '100 closed issues from your own repositories, each checked by its tests.',
      tradeoff: 'A full round costs a few hundred dollars. Run a small sample on every change.',
    },
    {
      id: 'subagents',
      name: 'Parallel sub-agents',
      at: [3, 0],
      tldr: 'Splits a task over several agents that work at the same time.',
      example: 'Good for reading ten services at once. Poor for ten edits that depend on each other.',
      tradeoff: 'Each has its own context to fill. It is faster, for about twice the tokens.',
    },
  ],
  inside: insideCodingAgents,
  wires: [
    { from: 'api', to: 'scheduler' },
    { from: 'scheduler', to: 'orchestrator' },
    { from: 'api', to: 'orchestrator', unless: ['scheduler'] },
    { from: 'orchestrator', to: 'model' },
    { from: 'orchestrator', to: 'sandbox' },
    { from: 'orchestrator', to: 'log' },
    { from: 'orchestrator', to: 'compaction' },
    { from: 'orchestrator', to: 'subagents' },
    { from: 'orchestrator', to: 'evals', background: true },
    { from: 'sandbox', to: 'proxy' },
    { from: 'proxy', to: 'git' },
    { from: 'sandbox', to: 'git', unless: ['proxy'] },
    { from: 'sandbox', to: 'tests' },
    { from: 'warm', to: 'sandbox', background: true },
  ],
  dials: [
    { id: 'pool', part: 'warm', label: 'Sandboxes kept ready', min: 0, max: 60, step: 1, start: 5 },
    { id: 'compactAt', part: 'compaction', label: 'Summarise when the context reaches', min: 30_000, max: 200_000, step: 10_000, start: 200_000, unit: 'tokens' },
  ],
  evaluate(design) {
    const tier = design.is('model.tier', 'large') ? 'large' : 'small'
    const price = PRICES[tier]
    const compactAt = design.has('compaction') ? design.dial('compactAt') : Infinity
    const { input, written, peak } = runTokens(compactAt)
    const paid = design.is('model.cache', 'on')
      ? (input - written) * CACHE_READ + written * CACHE_WRITE
      : input
    const effort = design.has('subagents') ? 1.8 : 1
    const thinking = ((paid * price.input + CALLS * 400 * price.output) / 1e6) * effort
    const pool = design.has('warm') ? design.dial('pool') : 0
    const machines = 0.03 + (pool * 0.1 * 24) / RUNS
    const cost = thinking + machines

    const rot = Math.max(0, peak - 120_000) / 1000
    const forgets = Math.max(0, 80_000 - compactAt) / 1000
    const success =
      (tier === 'large' ? 0.5 : 0.3) +
      (design.has('tests') ? 0.14 : 0) +
      (design.has('subagents') ? 0.02 : 0) -
      0.0012 * rot -
      0.002 * forgets

    const warmStart = pool > 0 ? poissonAtMost(pool - 1, STARTS_DURING_REFILL) : 0
    const start = warmStart >= 0.95 ? 2_000 : 90_000
    const step = 7_000
    return {
      trace: {
        title: 'From issue to first test run',
        spans: [
          { part: 'api', label: 'Accept the task', ms: 100 },
          ...(design.has('scheduler') ? [{ part: 'scheduler', label: 'Wait for a turn', ms: 200 }] : []),
          { part: start < 10_000 ? 'warm' : 'sandbox', label: start < 10_000 ? 'Take a ready sandbox' : 'Clone and install', ms: start },
          { part: 'model', label: 'Read the issue', ms: step },
          { part: 'sandbox', label: 'Search the code', ms: 800 },
          { part: 'model', label: 'Write a fix', ms: step },
          ...(design.has('log') ? [{ part: 'log', label: 'Save the steps', ms: 30 }] : []),
          { part: design.has('tests') ? 'tests' : 'sandbox', label: 'Run the tests', ms: 25_000 },
        ],
      },
      metrics: [
        {
          id: 'success',
          label: 'Pull requests worth merging',
          shown: percent(success),
          target: 'at least 60%',
          ok: success >= 0.6,
          how: [
            `The model alone manages ${tier === 'large' ? '50%' : '30%'}.`,
            design.has('tests') && 'Being sent back to failing tests adds 14 points.',
            rot > 0 && `The context reaches ${count(peak)} tokens, and attention suffers past 120,000.`,
            forgets > 0 && 'Summarising this early loses details the agent needs again.',
          ]
            .filter(Boolean)
            .join(' '),
        },
        {
          id: 'cost',
          label: 'Cost per run',
          shown: dollars(cost),
          target: 'under $4',
          ok: cost < 4,
          how: `${CALLS} calls send ${(input / 1e6).toFixed(1)} million tokens, billed like ${(paid / 1e6).toFixed(1)} million${design.is('model.cache', 'on') ? ' because most are read from the cache' : ''}. Output adds ${dollars((CALLS * 400 * price.output) / 1e6)}, machines ${dollars(machines)}.`,
        },
        {
          id: 'start',
          label: 'Time until it starts',
          shown: duration(start),
          target: 'under 10 s',
          ok: start < 10_000,
          how: `Replacing a used sandbox takes 90 seconds, and about 11 runs start in that time. With ${pool} ready, ${percent(warmStart)} of runs find one. The slowest 5% decide this number.`,
        },
        {
          id: 'lost',
          label: 'Work lost when a server restarts',
          shown: design.has('log') ? '1 step' : 'Up to 20 min',
          target: 'at most 1 step',
          ok: design.has('log'),
          how: design.has('log')
            ? 'Every step is saved before the next one starts, so another server can continue.'
            : 'The run lives in the memory of one process, and ends with it.',
        },
      ],
    }
  },
  incidents: [
    {
      id: 'steal',
      title: 'A dependency phones home',
      story: 'npm install runs a script that posts every environment variable to a stranger’s server.',
      hint: 'Two questions: can it reach that server, and is there anything worth sending?',
      run: (design) =>
        design.has('proxy')
          ? { ok: true, at: 'proxy', text: 'The host isn’t on the list, so the request fails. The git token was never in the sandbox to begin with.' }
          : { ok: false, at: 'sandbox', text: 'The token leaves with everything else. The sandbox worked perfectly, and the customer’s repository is gone.' },
    },
    {
      id: 'escape',
      title: 'A kernel bug makes the news',
      story: 'A published exploit lets a process in a container become root on the host.',
      hint: 'What do two customers on the same host share?',
      run: (design) =>
        design.is('sandbox.isolation', 'vm')
          ? { ok: true, at: 'sandbox', text: 'It gives root inside a virtual machine that holds one customer’s run and is about to be deleted. You patch without panic.' }
          : { ok: false, at: 'sandbox', text: 'Any run could have read every other customer’s code on that host. You can’t prove that none did.' },
    },
    {
      id: 'deploy',
      title: 'You deploy at noon',
      story: '150 runs are in progress when the servers restart.',
      hint: 'Where does a run live between two steps?',
      run: (design) =>
        design.has('log')
          ? { ok: true, at: 'log', text: 'New servers read the logs and carry on. Runs pause for a few seconds.' }
          : { ok: false, at: 'orchestrator', text: '150 runs start over from nothing, and about $250 of tokens with them.' },
    },
    {
      id: 'migration',
      title: 'A task with 200 steps',
      story: 'A customer asks to move their app to a new framework version. The context would reach 310,000 tokens.',
      hint: 'The window ends at 200,000. Something has to give before that.',
      run: (design) =>
        design.has('compaction') && design.dial('compactAt') < 200_000
          ? { ok: true, at: 'compaction', text: 'The history is summarised along the way. The task and the list of finished files always stay.' }
          : { ok: false, at: 'model', text: 'At step 127 the API refuses the request: too many tokens. An hour of work ends without a pull request.' },
    },
    {
      id: 'flood',
      title: 'One customer submits 500 tasks',
      story: 'They pointed a script at their whole backlog.',
      hint: 'First come, first served isn’t fair when one customer comes 500 times.',
      run: (design) =>
        design.has('scheduler')
          ? { ok: true, at: 'scheduler', text: 'They get 20 runs at a time and see their place in the queue. Everyone else starts at once.' }
          : { ok: false, at: 'orchestrator', text: 'They take all 150 places for over an hour. Every other customer waits behind them.' },
    },
    {
      id: 'upgrade',
      title: 'A better model comes out',
      story: 'Its benchmark scores are higher, so you switch. It uses your edit tool differently.',
      hint: 'You need to know how it does on your tasks, with your tools.',
      run: (design) =>
        design.has('evals')
          ? { ok: true, at: 'evals', text: 'Replaying 100 old issues shows failed edits doubling. You adjust the tool description, and then switch.' }
          : { ok: false, at: 'model', text: 'Runs get longer and dearer, and fewer are merged. It takes two weeks to connect that to the switch.' },
    },
  ],
  review: [
    {
      id: 'quadratic',
      prompt: 'A run gets twice as many steps. Without compaction or caching, what happens to its input cost?',
      options: [
        { text: 'It doubles.', why: 'That would hold if each call were the same size. Each one also carries everything before it.' },
        { text: 'It roughly quadruples.', why: 'Twice the calls, with twice the context on average.' },
        { text: 'It stays the same, because the task is the same.', why: 'You pay per token sent, and every call sends the context again.' },
      ],
      answer: 1,
      step: 'size',
    },
    {
      id: 'secret',
      prompt: 'Why add the git token in the proxy instead of giving it to the sandbox with a warning in the prompt?',
      options: [
        { text: 'It makes pushes faster.', why: 'It adds a hop. Speed isn’t the reason.' },
        { text: 'Code in the sandbox may be hostile, and it can’t leak what it can’t read.', why: 'The prompt only speaks to the model. A malicious package never reads it.' },
        { text: 'Models refuse to use tokens.', why: 'They use them readily, which is part of the problem.' },
      ],
      answer: 1,
      step: 'break',
    },
    {
      id: 'compact',
      prompt: 'Why not compact at 30,000 tokens, to keep every call cheap?',
      options: [
        { text: 'The summary would be longer than the original.', why: 'It is 6,000 tokens. The size is fine.' },
        { text: 'The agent forgets details it needs, and the cache is rebuilt every few steps.', why: 'It opens the same files again and repeats failed ideas. Compact rarely, and keep what matters.' },
        { text: 'The API doesn’t allow it.', why: 'You decide what goes into each call.' },
      ],
      answer: 1,
      step: 'build',
    },
  ],
  reference: {
    parts: ['api', 'orchestrator', 'model', 'sandbox', 'git', 'scheduler', 'proxy', 'log', 'compaction', 'warm', 'tests', 'evals'],
    settings: { 'model.tier': 'large', 'model.cache': 'on', 'sandbox.isolation': 'vm' },
    dials: { pool: 20, compactAt: 100_000 },
  },
  reasons: [
    { title: 'Caching first, compaction second', text: 'Caching cuts the cost of a run by about 85% without losing anything. Compaction takes off some more and keeps long runs inside the window.' },
    { title: 'Three layers around the sandbox', text: 'A virtual machine contains the code, the proxy limits where it can talk to, and the token stays outside. Each one covers for a failure in another.' },
    { title: 'Twenty warm sandboxes', text: 'Eleven runs start while one sandbox is replaced, on average. Twenty covers the busy minutes too, for two cents a run.' },
    { title: 'Tests the agent can’t skip', text: 'The largest gain in quality here comes from a check, not from a bigger model or more agents.' },
  ],
  atTenTimes: [
    'Snapshot a prepared sandbox for each repository, so that a new one starts from the snapshot in seconds.',
    'Let the agent open files again by name after compaction, instead of keeping them in the summary.',
    'Report cost per merged pull request, not per run. That is what customers pay for.',
  ],
  code: {
    file: 'runAgent.ts',
    intro: 'An agent loop that can stop at any line and be continued by another server.',
    source,
  },
  sources: [
    { title: 'Effective harnesses for long-running agents, Anthropic', url: 'https://anthropic.com/engineering/effective-harnesses-for-long-running-agents' },
    { title: 'Effective context engineering for AI agents, Anthropic', url: 'https://anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
  ],
  video: {
    id: 'LP5OCa20Zpg',
    title: 'Tips for building AI agents',
    by: 'Anthropic',
    why: 'Engineers on what they would change about agents they built.',
  },
}
