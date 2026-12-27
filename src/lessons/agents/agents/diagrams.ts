import type { SysSpec, SysStep, Variant } from '../../../components/diagrams/SystemDiagram'
import { CASES } from './cases'

export const LOOP: SysSpec = {
  height: 304,
  nodes: [
    { id: 'person', label: 'You', x: 48, y: 150, w: 80, actor: 'person' },
    { id: 'code', label: 'Your code\nruns the loop', x: 230, y: 150, w: 140, actor: 'code' },
    { id: 'model', label: 'Model\npicks the next step', x: 230, y: 34, w: 160, actor: 'model' },
    { id: 'tool', label: 'Tools\nlook things up or act', x: 230, y: 266, w: 180, actor: 'world' },
  ],
  edges: [
    { id: 'task', from: 'person', to: 'code', label: 'task', shift: -12 },
    { id: 'answer', from: 'code', to: 'person', label: 'answer', shift: 12 },
    { id: 'context', from: 'code', to: 'model', label: 'all so far', shift: -30 },
    { id: 'request', from: 'model', to: 'code', label: 'tool request', shift: 30 },
    { id: 'call', from: 'code', to: 'tool', label: 'run it', shift: -30 },
    { id: 'result', from: 'tool', to: 'code', label: 'result', shift: 30 },
  ],
}

export const LOOP_STEPS: readonly SysStep[] = [
  {
    title: 'You give it a task, not steps',
    text: '“Order 1042 arrived broken. Sort it out.” Nobody has written down what to do next.',
    facts: {
      in: 'Plain words from a person',
      out: 'The first message of the conversation',
      risk: 'the task does not say what “done” looks like',
    },
    on: ['person', 'task', 'code'],
  },
  {
    title: 'Your code sends everything to the model',
    text: 'The model gets the task and a list of tools it may ask for, such as get_order and refund.',
    facts: {
      in: 'Instructions, tools and all messages so far',
      out: 'One request over HTTP',
      cost: 'Every token in it, on every turn',
      risk: 'a tool description is vague, so the model picks the wrong tool',
    },
    code: `{
  "system": "You help customers with orders.",
  "tools": ["get_order", "refund"],
  "messages": [
    { "role": "user",
      "content": "Order 1042 arrived broken." }
  ]
}`,
    on: ['code', 'context', 'model'],
  },
  {
    title: 'The model asks for a tool',
    text: 'It cannot run anything. It writes a request: “call get_order with 1042”.',
    facts: {
      in: 'The whole conversation',
      out: 'A tool name and its input, as JSON',
      risk: 'it invents an order number instead of asking for one',
    },
    code: `{ "type": "tool_use",
  "name": "get_order",
  "input": { "order_id": "1042" } }`,
    on: ['model', 'request', 'code'],
  },
  {
    title: 'Your code runs the tool',
    text: 'An ordinary function call or API request. The result, “delivered yesterday, 49 euros”, comes back as text.',
    facts: {
      in: 'The name and input that the model wrote',
      out: 'A result as text, or an error as text',
      risk: 'you trust the input. Check it as you would check a web form',
    },
    code: `get_order({ order_id: "1042" })
"delivered yesterday, 49 euros"`,
    on: ['code', 'call', 'tool', 'result'],
  },
  {
    title: 'Around again',
    text: 'The result joins the conversation and the model decides again. Now it can ask for a refund, because it knows the order.',
    facts: {
      in: 'Everything from before, plus the new result',
      out: 'The next request',
      cost: 'More than the last turn, because the conversation has grown',
      risk: 'the same call fails again and again and nothing stops it',
    },
    code: `user       Order 1042 arrived broken.
assistant  get_order 1042
tool       delivered yesterday, 49 euros
assistant  refund 1042, 49 euros`,
    on: ['code', 'context', 'model', 'request'],
  },
  {
    title: 'No tool request means it is done',
    text: 'When the model answers in plain text, your code ends the loop and shows you the answer.',
    facts: {
      in: 'A reply without a tool request',
      out: 'The answer',
      risk: 'the model says “refunded” but never made the call',
    },
    on: ['code', 'answer', 'person'],
  },
]

export const KINDS: readonly Variant[] = [
  {
    id: 'chatbot',
    name: 'Chatbot',
    example: CASES.chatbot,
    spec: {
      height: 214,
      nodes: [
        { id: 'person', label: 'Customer', x: 180, y: 28, actor: 'person' },
        { id: 'model', label: 'Model\nwrites a reply', x: 180, y: 176, w: 140, actor: 'model' },
      ],
      edges: [
        { id: 'question', from: 'person', to: 'model', label: 'question', shift: -30 },
        { id: 'reply', from: 'model', to: 'person', label: 'text', shift: 30 },
      ],
    },
    steps: [
      {
        title: 'Text in, text out',
        text: 'It can explain the refund policy. It cannot see order 1042, and it cannot refund anything.',
        on: ['person', 'question', 'model', 'reply'],
      },
    ],
  },
  {
    id: 'workflow',
    name: 'Workflow',
    example: CASES.workflow,
    spec: {
      height: 422,
      frames: [{ label: 'Your code fixes the order', x: 60, y: 66, w: 240, h: 290 }],
      nodes: [
        { id: 'person', label: 'Customer', x: 180, y: 24, actor: 'person' },
        { id: 'lookup', label: 'Look up the order', x: 180, y: 122, w: 170, actor: 'code' },
        {
          id: 'model',
          label: 'Model decides:\nis it damage?',
          x: 180,
          y: 206,
          w: 170,
          actor: 'model',
        },
        { id: 'refund', label: 'Refund if under €100', x: 180, y: 304, w: 190, actor: 'code' },
        { id: 'reply', label: 'Send the reply', x: 180, y: 398, w: 140, actor: 'world' },
      ],
      edges: [
        { id: 'a', from: 'person', to: 'lookup' },
        { id: 'b', from: 'lookup', to: 'model' },
        { id: 'c', from: 'model', to: 'refund', label: 'yes or no' },
        { id: 'd', from: 'refund', to: 'reply' },
      ],
    },
    steps: [
      {
        title: 'Code decides what comes next',
        text: 'The steps are the same for every ticket. You can test each one, and you know what a run will cost.',
        on: ['person', 'a', 'lookup', 'model', 'refund', 'b', 'c'],
      },
      {
        title: 'The model fills in one step',
        text: 'It handles the part that is hard to code, reading a messy complaint, and nothing else.',
        on: ['model'],
      },
      {
        title: 'Unplanned cases fall through',
        text: 'If the parcel was lost instead of broken, this workflow has no branch for it until you add one.',
        on: ['refund', 'd', 'reply'],
      },
    ],
  },
  {
    id: 'agent',
    name: 'Agent',
    example: CASES.agentKind,
    spec: LOOP,
    steps: [
      {
        title: 'The model decides what comes next',
        text: 'After each result it picks another tool or finishes. For a lost parcel it might check the carrier first, although nobody wrote that branch.',
        on: ['person', 'task', 'model', 'request', 'code', 'context'],
      },
      {
        title: 'Your code still holds the controls',
        text: 'It decides which tools exist, which calls are allowed and when to stop. That surrounding code is called the harness.',
        on: ['code', 'answer'],
      },
      {
        title: 'You pay for the freedom',
        text: 'Two runs of the same ticket can take different paths, so cost, time and mistakes are harder to predict.',
        on: ['call', 'tool', 'result'],
      },
    ],
  },
]

export const STOPS: SysSpec = {
  height: 372,
  nodes: [
    {
      id: 'code',
      topic: 'stop-check',
      label: 'The loop\n\nchecks\nafter\nevery\nturn',
      x: 58,
      y: 186,
      w: 96,
      h: 348,
      actor: 'code',
    },
    { id: 'done', label: 'No tool requested', x: 250, y: 34, w: 190, actor: 'model' },
    { id: 'turns', label: 'Turn limit reached', x: 250, y: 110, w: 190, actor: 'code' },
    { id: 'budget', label: 'Time or money spent', x: 250, y: 186, w: 190, actor: 'code' },
    { id: 'stuck', label: 'Same call repeated', x: 250, y: 262, w: 190, actor: 'code' },
    { id: 'person', label: 'A person steps in', x: 250, y: 338, w: 190, actor: 'person' },
  ],
  edges: ['done', 'turns', 'budget', 'stuck', 'person'].map((to) => ({
    id: `to-${to}`,
    from: 'code',
    to,
  })),
}

export const STOPS_STEPS: readonly SysStep[] = [
  {
    title: 'The model is finished',
    text: 'It replied without asking for a tool. That is the normal end, but it is only a claim. A check, such as running the tests, tells you whether it is true.',
    on: ['code', 'done', 'to-done'],
  },
  {
    title: 'Turn limit',
    text: 'The simplest guard, and the one never to skip. Report that the limit was reached, so an unfinished run does not look finished.',
    on: ['code', 'turns', 'to-turns'],
  },
  {
    title: 'Budget',
    text: 'Later turns cost more, because the whole conversation is sent again. Limit tokens or euros as well as turns, and add a time limit for anyone waiting.',
    on: ['code', 'budget', 'to-budget'],
  },
  {
    title: 'No progress',
    text: 'If the same call returns the same error three times, a fourth will not help. Stop, or tell the model to try another way.',
    on: ['code', 'stuck', 'to-stuck'],
  },
  {
    title: 'A person',
    text: 'Someone presses stop, or the agent needs an approval or an answer. Save the conversation, and it can continue later from the same point.',
    on: ['code', 'person', 'to-person'],
  },
]

const across = (ids: readonly (readonly [string, string])[], y: number, topic: string) =>
  ids.map(([id, label], i) => ({
    id,
    topic,
    label,
    x: 62 + i * 118,
    y,
    w: 108,
    actor: 'model' as const,
  }))

export const PATTERNS: readonly Variant[] = [
  {
    id: 'chain',
    name: 'Chain',
    example: CASES.chain,
    spec: {
      height: 330,
      nodes: [
        {
          id: 'first',
          topic: 'prompt-chain',
          label: 'Write an outline',
          x: 150,
          y: 30,
          w: 170,
          actor: 'model',
        },
        {
          id: 'gate',
          topic: 'chain-gate',
          label: 'Is it complete?',
          x: 150,
          y: 120,
          w: 150,
          actor: 'code',
        },
        {
          id: 'second',
          topic: 'prompt-chain',
          label: 'Write the text',
          x: 150,
          y: 210,
          w: 170,
          actor: 'model',
        },
        {
          id: 'third',
          topic: 'prompt-chain',
          label: 'Translate it',
          x: 150,
          y: 300,
          w: 170,
          actor: 'model',
        },
        { id: 'fail', topic: 'chain-gate', label: 'Stop', x: 312, y: 120, w: 76, actor: 'code' },
      ],
      edges: [
        { id: 'a', from: 'first', to: 'gate' },
        { id: 'b', from: 'gate', to: 'second', label: 'yes' },
        { id: 'c', from: 'second', to: 'third' },
        { id: 'd', from: 'gate', to: 'fail', label: 'no' },
      ],
    },
    steps: [
      {
        title: 'One call feeds the next',
        text: 'Each call has one easy job. Use it when the task always splits into the same steps.',
        on: ['first', 'a', 'gate', 'b', 'second', 'c', 'third'],
      },
      {
        title: 'Check in between',
        text: 'Plain code looks at the first result, so a bad outline does not turn into a bad article.',
        on: ['gate', 'd', 'fail'],
      },
    ],
  },
  {
    id: 'route',
    name: 'Route',
    example: CASES.route,
    spec: {
      height: 250,
      nodes: [
        {
          id: 'router',
          topic: 'routing',
          label: 'What kind of request?',
          x: 180,
          y: 30,
          w: 200,
          actor: 'model',
        },
        ...across(
          [
            ['a', 'Refund\nprompt'],
            ['b', 'Technical\nprompt'],
            ['c', 'Simple\nquestion'],
          ],
          144,
          'routing',
        ),
        {
          id: 'small',
          topic: 'small-model',
          label: 'Smaller,\ncheaper model',
          x: 298,
          y: 220,
          w: 124,
          actor: 'model',
        },
      ],
      edges: [
        {
          id: 'to-a',
          from: 'router',
          to: 'a',
          via: [
            [180, 82],
            [62, 82],
          ],
        },
        { id: 'to-b', from: 'router', to: 'b' },
        {
          id: 'to-c',
          from: 'router',
          to: 'c',
          via: [
            [180, 82],
            [298, 82],
          ],
        },
        { id: 'down', from: 'c', to: 'small' },
      ],
    },
    steps: [
      {
        title: 'Sort first, then specialise',
        text: 'One prompt for everything gets worse with every case you add. A router sends each request to a prompt made for it.',
        on: ['router', 'to-a', 'to-b', 'to-c', 'a', 'b', 'c'],
      },
      {
        title: 'Spend where it matters',
        text: 'Easy requests can go to a cheaper model. This only works if the sorting is reliable, so measure that first.',
        on: ['c', 'down', 'small'],
      },
    ],
  },
  {
    id: 'parallel',
    name: 'Parallel',
    example: CASES.parallel,
    spec: {
      height: 256,
      nodes: [
        {
          id: 'split',
          topic: 'parallel',
          label: 'Split a code review',
          x: 180,
          y: 28,
          w: 180,
          actor: 'code',
        },
        ...across(
          [
            ['a', 'Security'],
            ['b', 'Speed'],
            ['c', 'Style'],
          ],
          128,
          'parallel',
        ),
        {
          id: 'merge',
          topic: 'parallel',
          label: 'Merge the findings',
          x: 180,
          y: 228,
          w: 180,
          actor: 'code',
        },
      ],
      edges: [
        {
          id: '1',
          from: 'split',
          to: 'a',
          via: [
            [180, 78],
            [62, 78],
          ],
        },
        { id: '2', from: 'split', to: 'b' },
        {
          id: '3',
          from: 'split',
          to: 'c',
          via: [
            [180, 78],
            [298, 78],
          ],
        },
        {
          id: '4',
          from: 'a',
          to: 'merge',
          via: [
            [62, 180],
            [180, 180],
          ],
        },
        { id: '5', from: 'b', to: 'merge' },
        {
          id: '6',
          from: 'c',
          to: 'merge',
          via: [
            [298, 180],
            [180, 180],
          ],
        },
      ],
    },
    steps: [
      {
        title: 'Independent parts at the same time',
        text: 'Each call pays full attention to one concern, and you wait only for the slowest one.',
        on: ['split', '1', '2', '3', 'a', 'b', 'c'],
      },
      {
        title: 'Or ask the same question several times',
        text: 'Run one check three times and let the majority decide. It costs three times as much and gives a steadier answer.',
        on: ['a', 'b', 'c', '4', '5', '6', 'merge'],
      },
    ],
  },
  {
    id: 'orchestrate',
    name: 'Orchestrate',
    example: CASES.orchestrate,
    spec: {
      height: 266,
      nodes: [
        {
          id: 'lead',
          topic: 'orchestrator',
          label: 'Lead decides what\nneeds doing',
          x: 180,
          y: 36,
          w: 180,
          actor: 'model',
        },
        { id: 'w1', topic: 'subagent', label: 'Worker', x: 62, y: 144, w: 100, actor: 'model' },
        { id: 'w2', topic: 'subagent', label: 'Worker', x: 180, y: 144, w: 100, actor: 'model' },
        {
          id: 'w3',
          topic: 'subagent',
          label: 'As many as\nneeded',
          x: 298,
          y: 144,
          w: 112,
          actor: 'model',
        },
        {
          id: 'merge',
          topic: 'orchestrator',
          label: 'Lead combines',
          x: 180,
          y: 240,
          w: 150,
          actor: 'model',
        },
      ],
      edges: [
        {
          id: '1',
          from: 'lead',
          to: 'w1',
          via: [
            [180, 94],
            [62, 94],
          ],
        },
        { id: '2', from: 'lead', to: 'w2' },
        {
          id: '3',
          from: 'lead',
          to: 'w3',
          via: [
            [180, 94],
            [298, 94],
          ],
        },
        {
          id: '4',
          from: 'w1',
          to: 'merge',
          via: [
            [62, 194],
            [180, 194],
          ],
        },
        { id: '5', from: 'w2', to: 'merge' },
        {
          id: '6',
          from: 'w3',
          to: 'merge',
          via: [
            [298, 194],
            [180, 194],
          ],
        },
      ],
    },
    steps: [
      {
        title: 'The parts are not known in advance',
        text: 'It looks like the parallel pattern, but here a model decides how to split the work. A change might touch two files or twelve.',
        on: ['lead', '1', '2', '3', 'w1', 'w2', 'w3'],
      },
      {
        title: 'One model puts it together',
        text: 'The lead sees every result and writes one answer. This is the usual shape of multi-agent systems too.',
        on: ['w1', 'w2', 'w3', '4', '5', '6', 'merge'],
      },
    ],
  },
  {
    id: 'evaluate',
    name: 'Evaluate',
    example: CASES.evaluate,
    spec: {
      height: 282,
      nodes: [
        {
          id: 'writer',
          topic: 'evaluator',
          label: 'Write a draft',
          x: 180,
          y: 30,
          w: 160,
          actor: 'model',
        },
        {
          id: 'judge',
          topic: 'evaluator',
          label: 'Judge it against\nclear criteria',
          x: 180,
          y: 150,
          w: 160,
          actor: 'model',
        },
        { id: 'done', topic: 'evaluator', label: 'Accept', x: 180, y: 256, w: 110, actor: 'code' },
      ],
      edges: [
        { id: 'a', from: 'writer', to: 'judge', label: 'draft', shift: 30 },
        { id: 'b', from: 'judge', to: 'writer', label: 'what to fix', shift: -30 },
        { id: 'c', from: 'judge', to: 'done', label: 'good enough' },
      ],
    },
    steps: [
      {
        title: 'Write, judge, improve',
        text: 'Use it when feedback clearly makes the result better, as with a translation or a search that may have missed something.',
        on: ['writer', 'a', 'judge', 'b'],
      },
      {
        title: 'Agree on “good enough”',
        text: 'Without clear criteria the judge always finds something. Set the bar and a maximum number of rounds.',
        on: ['judge', 'c', 'done'],
      },
    ],
  },
]
