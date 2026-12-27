import { CASES } from './cases'
import type { Lane, Message } from '../../../components/diagrams/SequenceDiagram'
import type { SysSpec, SysStep, Variant } from '../../../components/diagrams/SystemDiagram'

export const CALL_LANES: readonly Lane[] = [
  { id: 'model', label: 'Model', actor: 'model' },
  { id: 'code', label: 'Your code', actor: 'code' },
  { id: 'api', label: 'Order API', actor: 'world' },
]

export const CALL: readonly Message[] = [
  {
    from: 'code',
    to: 'model',
    label: 'question + tools',
    title: 'Send the question and the tool list',
    text: 'Each tool is a name, a description and a JSON Schema for its input. The model never sees your implementation.',
    facts: {
      in: 'Messages, plus a description of each tool',
      out: 'A request to the model',
      cost: 'Tool descriptions are read, and paid for, on every call',
      risk: 'two tools sound alike, so the model mixes them up',
    },
    code: `{
  "tools": [{
    "name": "get_order",
    "description": "Status, date and price of one order.",
    "input_schema": {
      "type": "object",
      "properties": { "order_id": { "type": "string" } },
      "required": ["order_id"]
    }
  }],
  "messages": [{ "role": "user", "content": "Where is order 1042?" }]
}`,
  },
  {
    from: 'model',
    to: 'code',
    label: 'tool_use',
    title: 'The model writes a request',
    text: 'The reply stops with the reason tool_use. It names a tool and fills in the input. The id connects the coming result to this request.',
    facts: {
      in: 'Everything above',
      out: 'A tool name, input and id',
      risk: 'a required value is missing and the model fills in a guess',
    },
    code: `{
  "stop_reason": "tool_use",
  "content": [{
    "type": "tool_use",
    "id": "toolu_01",
    "name": "get_order",
    "input": { "order_id": "1042" }
  }]
}`,
  },
  {
    from: 'code',
    to: 'code',
    label: 'check it',
    title: 'Your code checks the request',
    text: 'Does the tool exist? Does the input match the schema? May this user see this order? Treat the input like a form submitted by a stranger.',
    facts: {
      in: 'JSON written by the model',
      out: 'A valid call, or an error message to send back',
      risk: 'you check the format but not who is allowed to see the order',
    },
  },
  {
    from: 'code',
    to: 'api',
    label: 'GET /orders/1042',
    title: 'Your code makes the call',
    text: 'With your credentials, your timeout and your logging. The model never holds the API key.',
    facts: {
      in: 'Checked input and your credentials',
      out: 'An HTTP request',
      risk: 'there is no timeout, so one slow service blocks the whole run',
    },
  },
  {
    from: 'api',
    to: 'code',
    label: '200, 4 KB of JSON',
    title: 'The answer comes back',
    text: 'It is made for programs: forty fields, internal ids, nested objects. Most of it would waste the model’s attention.',
    facts: {
      in: 'The request',
      out: 'A status and a body',
      risk: 'the service returns 200 with an error inside',
    },
    reply: true,
  },
  {
    from: 'code',
    to: 'model',
    label: 'tool_result',
    title: 'Return only what matters',
    text: 'A new request holds the conversation so far, the model’s request, and the result with the same id.',
    facts: {
      in: 'Forty fields',
      out: 'The four that answer the question',
      cost: 'Fewer tokens now and on every later turn',
      risk: 'you cut the field the model needs next, and it calls again',
    },
    code: `{
  "role": "user",
  "content": [{
    "type": "tool_result",
    "tool_use_id": "toolu_01",
    "content": "Order 1042: shipped 3 May, arrives 6 May, 49 EUR"
  }]
}`,
  },
  {
    from: 'model',
    to: 'code',
    label: 'final text',
    title: 'The model answers',
    text: '“Your order is on its way and arrives on 6 May.” The stop reason is now end_turn, so the loop ends.',
    facts: {
      in: 'The conversation with the result',
      out: 'Text for the person',
      risk: 'the result was empty and the model fills the gap',
    },
    reply: true,
  },
]

export const PIPELINE: SysSpec = {
  height: 458,
  nodes: [
    {
      id: 'request',
      topic: 'tool-request',
      label: 'Tool request',
      x: 112,
      y: 28,
      w: 150,
      actor: 'model',
    },
    { id: 'exists', label: 'Tool exists?', x: 112, y: 114, w: 150, actor: 'code' },
    { id: 'schema', label: 'Input valid?', x: 112, y: 200, w: 150, actor: 'code' },
    { id: 'policy', topic: 'permission', label: 'Allowed?', x: 112, y: 286, w: 150, actor: 'code' },
    { id: 'run', topic: 'tool', label: 'Run it', x: 112, y: 372, w: 150, actor: 'world' },
    {
      id: 'result',
      topic: 'tool-result',
      label: 'Text for the model',
      x: 180,
      y: 436,
      w: 320,
      actor: 'data',
    },
    {
      id: 'error',
      topic: 'tool-error',
      label: 'Say what\nis wrong\nand how\nto fix it',
      x: 296,
      y: 243,
      w: 104,
      h: 190,
      actor: 'code',
    },
  ],
  edges: [
    { id: 'a', from: 'request', to: 'exists' },
    { id: 'b', from: 'exists', to: 'schema', label: 'yes' },
    { id: 'c', from: 'schema', to: 'policy', label: 'yes' },
    { id: 'd', from: 'policy', to: 'run', label: 'yes' },
    { id: 'e', from: 'run', to: 'result' },
    { id: 'x1', from: 'exists', to: 'error', label: 'no', via: [[268, 114]] },
    { id: 'x2', from: 'schema', to: 'error', label: 'no' },
    { id: 'x3', from: 'policy', to: 'error', label: 'no' },
    { id: 'x4', from: 'error', to: 'result' },
  ],
}

export const PIPELINE_STEPS: readonly SysStep[] = [
  {
    title: 'The good path',
    text: 'Four gates, each one a few lines of ordinary code. None of them needs a model.',
    on: ['request', 'a', 'exists', 'b', 'schema', 'c', 'policy', 'd', 'run', 'e', 'result'],
  },
  {
    title: 'A tool that does not exist',
    text: 'Models sometimes invent a plausible name. List the real ones, and the next request is usually right.',
    on: ['exists', 'x1', 'error', 'x4', 'result'],
  },
  {
    title: 'Input that does not fit',
    text: '“amount must be a number” beats “400 Bad Request”. Strict mode, which many APIs offer, prevents most of these before they reach you.',
    on: ['schema', 'x2', 'error', 'x4', 'result'],
  },
  {
    title: 'Not allowed',
    text: 'Say that it was refused, so the model looks for another way instead of trying again.',
    on: ['policy', 'x3', 'error', 'x4', 'result'],
  },
]

export const CODE_MODE: readonly Variant[] = [
  {
    id: 'direct',
    name: 'One call at a time',
    example: CASES.direct,
    spec: {
      height: 290,
      nodes: [
        { id: 'model', label: 'Model\nreads every row', x: 180, y: 36, w: 170, actor: 'model' },
        { id: 'code', label: 'Your code', x: 180, y: 150, w: 130, actor: 'code' },
        { id: 'tool', label: 'get_expenses\n20 people', x: 180, y: 252, w: 150, actor: 'world' },
      ],
      edges: [
        { id: 'a', from: 'model', to: 'code', label: '20 requests', shift: -30 },
        { id: 'b', from: 'code', to: 'model', label: '2,000 rows', shift: 30 },
        { id: 'c', from: 'code', to: 'tool', shift: -30 },
        { id: 'd', from: 'tool', to: 'code', shift: 30 },
      ],
    },
    steps: [
      {
        title: 'Everything passes through the model',
        text: 'To find who went over budget, the model reads 2,000 rows and adds them up in its head. That is slow, costly and easy to get wrong.',
        on: ['model', 'a', 'b', 'code', 'c', 'd', 'tool'],
      },
    ],
  },
  {
    id: 'program',
    name: 'The model writes a program',
    example: CASES.program,
    spec: {
      height: 290,
      nodes: [
        { id: 'model', label: 'Model\nwrites a script', x: 180, y: 36, w: 170, actor: 'model' },
        {
          id: 'sandbox',
          label: 'Sandbox\nloops, filters, adds up',
          x: 180,
          y: 150,
          w: 200,
          actor: 'code',
        },
        { id: 'tool', label: 'get_expenses\n20 people', x: 180, y: 260, w: 150, actor: 'world' },
      ],
      edges: [
        { id: 'a', from: 'model', to: 'sandbox', label: '1 script', shift: -30 },
        { id: 'b', from: 'sandbox', to: 'model', label: '3 names', shift: 30 },
        { id: 'c', from: 'sandbox', to: 'tool', shift: -30 },
        { id: 'd', from: 'tool', to: 'sandbox', shift: 30 },
      ],
    },
    steps: [
      {
        title: 'Only the answer reaches the model',
        text: 'The script calls the tool 20 times and prints three names. In Anthropic’s tests on complex research tasks, this used 37% fewer tokens on average.',
        on: ['model', 'a', 'b', 'sandbox', 'c', 'd', 'tool'],
      },
      {
        title: 'You now run code written by a model',
        text: 'It needs a sandbox without access to your secrets or network. For one simple lookup, a normal call is still the better choice.',
        on: ['sandbox'],
      },
    ],
  },
]
