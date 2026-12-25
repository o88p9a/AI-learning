import source from '../samples/streamWithFallback.ts?raw'
import { CACHE_READ, callCost, count, dollars, duration, percent, SPEED } from '../numbers'
import { insideSupportChat } from './inside/supportChat'
import type { Exercise } from '../types'

const REQUESTS = 1_000_000
const SYSTEM = 1_800
const QUESTION = 100
const PER_TURN = 250
const OUTPUT = 300

export const supportChat: Exercise = {
  id: 'support-chat',
  level: 'Easy',
  title: 'Support chat assistant',
  summary: 'Answer product questions in a chat box, fast and within a fixed budget.',
  tldr: 'A chat assistant is a thin API around a model call. The design work is everything around that call: what you resend each turn, what happens when the provider fails, and who can run up the bill.',
  example:
    '“How do I add a teammate?” goes to your API with the last few turns. The API adds your instructions, calls the model, and passes the words on as they arrive.',
  facts: [
    { label: 'Traffic', value: '200,000 conversations a month, 5 questions each. Peak is 10 times the average.' },
    { label: 'Prompt', value: '1,800 tokens of instructions, 250 tokens for each earlier turn you keep, 100 for the question.' },
    { label: 'Answer', value: '300 tokens on average.' },
    { label: 'Data', value: 'Public help content only. The assistant takes no actions.' },
  ],
  sizing: [
    {
      id: 'peak',
      prompt: 'How many requests per second arrive at peak?',
      unit: 'per second',
      answer: 3.9,
      tolerance: 0.15,
      working:
        '200,000 × 5 = 1,000,000 requests a month. A month has about 2.6 million seconds, so the average is 0.39 a second, and the peak is 10 times that: 3.9. Any web server handles this. The model’s price and speed are the hard part.',
    },
    {
      id: 'output',
      prompt: 'The small model charges $5 per million output tokens. What do the answers cost a month?',
      unit: 'dollars',
      answer: 1500,
      tolerance: 0.05,
      working: '1,000,000 answers × 300 tokens = 300 million tokens. 300 × $5 = $1,500. No caching reduces this part.',
    },
  ],
  parts: [
    {
      id: 'browser',
      name: 'Browser',
      at: [0, 1],
      fixed: true,
      tldr: 'Shows the chat and renders text as it arrives.',
      example: 'Reads a server-sent events stream and appends each piece to the message.',
      tradeoff: 'Never call the model from here. The API key would be public.',
    },
    {
      id: 'api',
      name: 'Chat API',
      at: [2, 1],
      fixed: true,
      tldr: 'Your server. It builds the prompt, calls the model and returns the answer.',
      example: 'POST /chat with a conversation id and a question. The instructions stay on the server.',
      tradeoff: 'Streaming holds a connection open for seconds, so check the timeouts of every proxy in between.',
      settings: [
        {
          id: 'reply',
          label: 'Send the answer',
          options: [
            { id: 'whole', label: 'When complete' },
            { id: 'stream', label: 'Word by word' },
          ],
        },
      ],
    },
    {
      id: 'model',
      name: 'Model',
      at: [4, 1],
      fixed: true,
      tldr: 'A hosted language model, paid per token read and written.',
      example: 'A small model costs $1 per million tokens in and $5 out. A large one costs $3 and $15.',
      tradeoff: 'Start with the smallest model that passes your evals. Moving up later is a one-line change.',
      settings: [
        {
          id: 'tier',
          label: 'Size',
          options: [
            { id: 'large', label: 'Large' },
            { id: 'small', label: 'Small' },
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
      id: 'limiter',
      name: 'Rate limiter',
      at: [1, 1],
      tldr: 'Caps how much one user can ask for in a period.',
      example: '60 questions an hour per account, counted in Redis. Number 61 gets a 429 and a time to retry.',
      tradeoff: 'Set limits in tokens as well as requests. One request with a huge paste can cost as much as fifty.',
    },
    {
      id: 'gateway',
      name: 'Fallback route',
      at: [3, 1],
      tldr: 'Sends the call to a second provider when the first one fails or is silent.',
      example: 'No first token within 2 seconds: cancel, and ask the backup model.',
      tradeoff: 'Prompts behave differently on another model, so run your evals against the backup too.',
    },
    {
      id: 'store',
      name: 'Conversation store',
      at: [2, 2],
      tldr: 'Keeps the messages on your side, because the model remembers nothing between calls.',
      example: 'A Postgres table of messages by conversation id, written as each answer finishes.',
      tradeoff: 'It holds what people typed, so it needs a retention period and a delete path.',
    },
    {
      id: 'moderation',
      name: 'Safety check',
      at: [2, 0],
      tldr: 'A small classifier that screens questions before the main model sees them.',
      example: 'Flags abuse, self-harm and attempts to change the assistant’s role, and picks a fixed reply.',
      tradeoff: 'It adds about 120 ms, and it will block some honest questions. Track how many.',
    },
    {
      id: 'traces',
      name: 'Traces and evals',
      at: [3, 0],
      tldr: 'Records every call, and scores answers against a fixed set of questions before each release.',
      example: '200 real questions with good answers. A prompt change that drops the score does not ship.',
      tradeoff: 'Traces contain user text. Redact them and limit who can read them.',
    },
    {
      id: 'semantic',
      name: 'Similar-answer cache',
      at: [1, 0],
      tldr: 'Returns a stored answer when a new question looks like an old one.',
      example: '“Cancel my plan” and “cancel my order” can look nearly identical to it.',
      tradeoff: 'A wrong match is a confident wrong answer. It suits fixed FAQs, not conversations.',
    },
    {
      id: 'queue',
      name: 'Job queue',
      at: [1, 2],
      tldr: 'Stores work to be done later and lets workers take it at their own pace.',
      example: 'Right for a nightly report. Here, a person is watching a cursor blink.',
      tradeoff: 'It smooths out bursts by making requests wait.',
    },
  ],
  inside: insideSupportChat,
  wires: [
    { from: 'browser', to: 'limiter' },
    { from: 'limiter', to: 'api' },
    { from: 'browser', to: 'api', unless: ['limiter'] },
    { from: 'api', to: 'gateway' },
    { from: 'gateway', to: 'model' },
    { from: 'api', to: 'model', unless: ['gateway'] },
    { from: 'api', to: 'moderation' },
    { from: 'api', to: 'store' },
    { from: 'api', to: 'traces', background: true },
    { from: 'api', to: 'semantic' },
    { from: 'api', to: 'queue' },
  ],
  dials: [
    { id: 'turns', part: 'api', label: 'Earlier turns sent with each question', min: 0, max: 20, step: 1, start: 20 },
  ],
  evaluate(design) {
    const tier = design.is('model.tier', 'small') ? 'small' : 'large'
    const cached = design.is('model.cache', 'on')
    const turns = design.dial('turns')
    const history = turns * PER_TURN
    const paidInput = SYSTEM * (cached ? CACHE_READ : 1) + QUESTION + history
    const each = callCost(tier, paidInput, OUTPUT)
    const extras = 300 + (design.has('moderation') ? 100 : 0)
    const share = design.has('semantic') ? 0.8 : 1
    const monthly = each * REQUESTS * share + extras

    const speed = SPEED[tier]
    const firstToken = speed.wait + (QUESTION + history + (cached ? 0 : SYSTEM)) / speed.read
    const spans = [
      ...(design.has('limiter') ? [{ part: 'limiter', label: 'Check the limit', ms: 5 }] : []),
      { part: 'api', label: 'Build the prompt', ms: 40 },
      ...(design.has('store') ? [{ part: 'store', label: 'Load the conversation', ms: 15 }] : []),
      ...(design.has('moderation') ? [{ part: 'moderation', label: 'Screen the question', ms: 120 }] : []),
      ...(design.has('semantic') ? [{ part: 'semantic', label: 'Look for a similar question', ms: 40 }] : []),
      ...(design.has('queue') ? [{ part: 'queue', label: 'Wait for a worker', ms: 700 }] : []),
      ...(design.has('gateway') ? [{ part: 'gateway', label: 'Pick a provider', ms: 10 }] : []),
      { part: 'model', label: 'Read the prompt', ms: firstToken },
      { part: 'model', label: 'Write the answer', ms: (OUTPUT / speed.write) * 1000 },
    ]
    const streams = design.is('api.reply', 'stream')
    const readableAfter = streams ? spans.length - 1 : spans.length
    const wait = spans.slice(0, readableAfter).reduce((sum, span) => sum + span.ms, 0)

    const understood = 1 - 0.65 ** turns
    const available = 0.9998 * (design.has('gateway') ? 1 - 0.005 ** 2 : 0.995)
    const abuse = design.has('limiter') ? 60 * 24 * each : 10 * 86_400 * each

    return {
      trace: { title: 'One slow request, among the slowest 5%', spans, readableAfter },
      metrics: [
        {
          id: 'wait',
          label: 'Wait for the first word',
          shown: duration(wait),
          target: 'under 1.5 s',
          ok: wait < 1500,
          how: streams
            ? 'Everything in the trace up to the model’s first token.'
            : 'The whole trace, because nothing is shown until the last token is written.',
        },
        {
          id: 'cost',
          label: 'Cost a month',
          shown: dollars(monthly),
          target: 'under $4,500',
          ok: monthly < 4500,
          how: `${count(paidInput)} input tokens at full price${cached ? ' (the cached instructions count for a tenth)' : ''} and ${OUTPUT} output tokens make ${dollars(each)} a request. Times ${count(REQUESTS * share)}, plus ${dollars(extras)} for the rest.`,
        },
        {
          id: 'memory',
          label: 'Follow-ups with full context',
          shown: percent(understood),
          target: 'at least 95%',
          ok: understood >= 0.95,
          how: `Each question needs the turn before it about 65% of the time, so ${turns} turns cover 1 − 0.65^${turns} of them.`,
        },
        {
          id: 'available',
          label: 'Requests answered',
          shown: percent(available, 2),
          target: 'at least 99.9%',
          ok: available >= 0.999,
          how: design.has('gateway')
            ? 'Both providers must fail at once: 0.5% × 0.5%. Your own API adds 0.02% of failures.'
            : 'You can’t be more reliable than the one provider you depend on: 99.5%.',
        },
        {
          id: 'abuse',
          label: 'Most one user can spend a day',
          shown: dollars(abuse),
          target: 'under $20',
          ok: abuse < 20,
          how: design.has('limiter')
            ? `60 requests an hour for 24 hours at ${dollars(each)}.`
            : `Nothing stops a script: 10 requests a second for a day at ${dollars(each)}.`,
        },
      ],
    }
  },
  incidents: [
    {
      id: 'outage',
      title: 'The model provider goes down',
      story: 'For 40 minutes, calls to your provider hang and then return 503.',
      hint: 'Something has to notice the silence and send the question elsewhere.',
      run: (design) =>
        design.has('gateway')
          ? { ok: true, at: 'gateway', text: 'After 2 silent seconds the route cancels and asks the backup. Answers start late, but they start.' }
          : { ok: false, at: 'model', text: 'Every chat shows a spinner and then an error, until the provider recovers.' },
    },
    {
      id: 'script',
      title: 'Someone scripts your chat box',
      story: 'A user finds your endpoint and uses it as a free model for their own product.',
      hint: 'Count what each account uses, before the expensive call.',
      run: (design) =>
        design.has('limiter')
          ? { ok: true, at: 'limiter', text: 'The account hits its hourly cap and gets 429s. Other users notice nothing.' }
          : { ok: false, at: 'api', text: 'You learn about it from the invoice, and real users get your provider’s rate-limit errors.' },
    },
    {
      id: 'tunnel',
      title: 'A phone loses signal mid-answer',
      story: 'The train enters a tunnel. The user reopens the page two minutes later.',
      hint: 'The model keeps no memory, and the browser tab is gone. Where do the messages live?',
      run: (design) =>
        design.has('store')
          ? { ok: true, at: 'store', text: 'The server finished and saved the answer. The page loads the conversation, complete.' }
          : { ok: false, at: 'browser', text: 'The conversation only existed in the tab. The user starts again.' },
    },
    {
      id: 'role',
      title: 'A screenshot goes viral',
      story: 'Someone gets your assistant to write an insulting poem about your own company.',
      hint: 'The main model does its best to be helpful. Something else should look at the question first.',
      run: (design) =>
        design.has('moderation')
          ? { ok: true, at: 'moderation', text: 'The check flags the attempt and a fixed reply goes out. Some will still get through, so keep watching the traces.' }
          : { ok: false, at: 'model', text: 'The instructions said to be on brand. The user asked nicely for something else.' },
    },
    {
      id: 'prompt',
      title: 'A prompt fix breaks other answers',
      story: 'You reword one line to fix a tone problem. Billing answers get worse, and nobody notices for a week.',
      hint: 'Prompts need regression tests, like any other code.',
      run: (design) =>
        design.has('traces')
          ? { ok: true, at: 'traces', text: 'The eval set drops from 94% to 81% on the pull request. The change doesn’t ship.' }
          : { ok: false, at: 'api', text: 'Support tickets about billing rise, and you have no recorded calls to look at.' },
    },
    {
      id: 'mixup',
      title: 'Two questions that look alike',
      story: 'One user asks how to cancel a plan. Another asks how to cancel an order.',
      hint: 'Is any part of your design answering from similarity instead of meaning?',
      run: (design) =>
        design.has('semantic')
          ? { ok: false, at: 'semantic', text: 'The cache scores them 0.96 alike and tells the second user how to close their account.' }
          : { ok: true, at: 'model', text: 'Each question gets its own answer.' },
    },
  ],
  review: [
    {
      id: 'resend',
      prompt: 'Why does a long conversation cost more per question than a short one?',
      options: [
        { text: 'The model has to load its memory of the user.', why: 'The model keeps nothing between calls. There is no memory to load.' },
        { text: 'Every earlier turn you keep is sent, and paid for, again.', why: 'Each call carries the whole history, so input grows with every turn unless you trim or cache it.' },
        { text: 'Answers get longer as the conversation goes on.', why: 'Answer length depends on the question. It is the input that grows.' },
      ],
      answer: 1,
      step: 'build',
    },
    {
      id: 'midstream',
      prompt: 'The main provider dies after 40 words have reached the user. What should the fallback do?',
      options: [
        { text: 'Restart the answer on the backup and append it.', why: 'The reader would see two half-answers in different words, joined in the middle.' },
        { text: 'Show the partial answer, say it was cut off, and offer a retry.', why: 'Falling back is only invisible before the first token. After that, be honest about what happened.' },
        { text: 'Hold all text back until the answer is complete, so this can’t happen.', why: 'That gives up streaming on every request to hide a rare failure.' },
      ],
      answer: 1,
      step: 'compare',
    },
    {
      id: 'cacheorder',
      prompt: 'You add the current time to the first line of the instructions. What happens to prompt caching?',
      options: [
        { text: 'Nothing. The rest of the prompt is unchanged.', why: 'Caches match from the first token. A change on line one makes everything after it new.' },
        { text: 'It stops working, because the cached part must match from the start.', why: 'Put stable text first and anything that changes last.' },
        { text: 'It gets cheaper, because the prompt is fresher.', why: 'The cache reuses computed state. Freshness has no value to it.' },
      ],
      answer: 1,
      step: 'build',
    },
  ],
  reference: {
    parts: ['browser', 'api', 'model', 'limiter', 'gateway', 'store', 'moderation', 'traces'],
    settings: { 'api.reply': 'stream', 'model.tier': 'small', 'model.cache': 'on' },
    dials: { turns: 8 },
  },
  reasons: [
    { title: 'Small model, cached instructions', text: 'The instructions are 1,800 tokens on every call and never change. Caching makes them almost free, and the small model does the rest of the saving.' },
    { title: 'Eight turns of history', text: 'That covers almost every follow-up. Sending 20 would add 3,000 tokens to each call to help a few percent of users.' },
    { title: 'Streaming', text: 'The answer takes as long as before, but the reader starts after one second instead of three.' },
    { title: 'No vector database, no queue', text: 'The help content fits in the instructions, and someone is waiting. Add retrieval when the content outgrows the prompt.' },
  ],
  atTenTimes: [
    'Negotiate reserved capacity. At 40 requests a second you will meet the provider’s token-per-minute limits.',
    'Summarise old turns in the background instead of dropping them.',
    'Send the few hard questions to the large model, chosen by a classifier you have evals for.',
  ],
  code: {
    file: 'streamWithFallback.ts',
    intro: 'Streaming with a fallback. It may only switch models before the first word is on screen.',
    source,
  },
  sources: [
    { title: 'Building a generative AI platform, Chip Huyen', url: 'https://huyenchip.com/2024/07/25/genai-platform.html' },
  ],
}
