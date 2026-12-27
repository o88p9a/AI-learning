import type { SysSpec, SysStep, Variant } from '../../../components/diagrams/SystemDiagram'
import { CASES } from './cases'

const at = (id: string, label: string, x: number, y: number, topic?: string) => ({
  id,
  label,
  x,
  y,
  w: 104,
  h: 58,
  actor: 'code' as const,
  ...(topic && { topic }),
})

export const ANATOMY: SysSpec = {
  height: 436,
  frames: [{ label: 'Harness', x: 4, y: 4, w: 352, h: 428 }],
  nodes: [
    at('prompt', 'Prompt\nbuilder', 64, 72, 'system-prompt'),
    at('tools', 'Tools', 180, 72, 'tool'),
    at('permission', 'Permissions', 296, 72),
    at('context', 'Context\nmanager', 64, 172, 'fit-context'),
    { id: 'model', label: 'Model', x: 180, y: 172, w: 104, h: 80, actor: 'model' },
    at('sandbox', 'Sandbox', 296, 172),
    at('state', 'Saved\nstate', 64, 272, 'checkpoint'),
    at('hooks', 'Hooks', 180, 272, 'hook'),
    at('check', 'Checks', 296, 272),
    at('limits', 'Limits', 64, 364, 'limits'),
    { id: 'trace', label: 'Trace of every step', x: 238, y: 364, w: 220, h: 58, actor: 'code' },
  ],
  edges: [],
}

export const ANATOMY_STEPS: readonly SysStep[] = [
  {
    title: 'Prompt builder',
    text: 'Puts together the instructions, project notes and tool list for each call. Without it, the model does not know where it is or how you work.',
    on: ['prompt', 'model'],
  },
  {
    title: 'Tools',
    text: 'Give the model hands: read, edit, search, run commands. Without them you have a chatbot.',
    on: ['tools', 'model'],
  },
  {
    title: 'Permissions',
    text: 'Decide which calls run, which need a person and which never happen. Without them, one bad idea is enough.',
    on: ['permission', 'tools'],
  },
  {
    title: 'Sandbox',
    text: 'Limits what a command can reach, even if it was allowed. Without it, a script from the internet runs with your access.',
    on: ['sandbox', 'tools'],
  },
  {
    title: 'Context manager',
    text: 'Clears and summarises. Without it, long runs get worse and then stop.',
    on: ['context', 'model'],
  },
  {
    title: 'Saved state',
    text: 'Files, git commits and a stored conversation. Without them, a crash after two hours costs two hours.',
    on: ['state'],
  },
  {
    title: 'Hooks',
    text: 'Your own code at fixed moments, for example a formatter after each edit. Without them, you hope the model remembers.',
    on: ['hooks', 'tools'],
  },
  {
    title: 'Checks',
    text: 'Tests, type checks or a second model that looks for problems. Without them, “done” is only a claim.',
    on: ['check', 'model'],
  },
  {
    title: 'Limits',
    text: 'Turns, time and money. Without them, a stuck agent is an open bill.',
    on: ['limits'],
  },
  {
    title: 'Trace',
    text: 'A record of every call and decision. Without it, you cannot say why the agent did something.',
    on: ['trace'],
  },
]

export const TURN: SysSpec = {
  height: 344,
  nodes: [
    {
      id: 'fit',
      topic: 'fit-context',
      label: '1 Fit the window',
      x: 90,
      y: 40,
      w: 156,
      actor: 'code',
    },
    {
      id: 'call',
      topic: 'model',
      label: '2 Call the model',
      x: 90,
      y: 128,
      w: 156,
      actor: 'model',
    },
    {
      id: 'read',
      topic: 'tool-request',
      label: '3 Read the reply',
      x: 90,
      y: 216,
      w: 156,
      actor: 'code',
    },
    { id: 'gate', topic: 'permission', label: '4 Allowed?', x: 90, y: 304, w: 156, actor: 'code' },
    {
      id: 'run',
      topic: 'sandbox',
      label: '5 Run the tool',
      x: 270,
      y: 304,
      w: 156,
      actor: 'world',
    },
    {
      id: 'trim',
      topic: 'tool-result',
      label: '6 Trim the result',
      x: 270,
      y: 216,
      w: 156,
      actor: 'code',
    },
    { id: 'hook', label: '7 Run hooks', x: 270, y: 128, w: 156, actor: 'code' },
    {
      id: 'save',
      topic: 'checkpoint',
      label: '8 Save and log',
      x: 270,
      y: 40,
      w: 156,
      actor: 'code',
    },
  ],
  edges: [
    { id: 'a', from: 'fit', to: 'call' },
    { id: 'b', from: 'call', to: 'read' },
    { id: 'c', from: 'read', to: 'gate' },
    { id: 'd', from: 'gate', to: 'run' },
    { id: 'e', from: 'run', to: 'trim' },
    { id: 'f', from: 'trim', to: 'hook' },
    { id: 'g', from: 'hook', to: 'save' },
    { id: 'h', from: 'save', to: 'fit' },
  ],
}

export const TURN_STEPS: readonly SysStep[] = [
  {
    title: 'Fit the window',
    text: 'Count tokens, clear or summarise if needed, and add anything new, such as a message the user typed meanwhile.',
    facts: {
      in: 'The saved conversation',
      out: 'A version that leaves room for the reply',
      risk: 'a summary drops the one detail that mattered',
    },
    on: ['fit'],
  },
  {
    title: 'Call the model',
    text: 'Stream the reply so people see progress. Retry when the API is busy, with a longer pause each time.',
    facts: {
      in: 'Instructions, tools and messages',
      out: 'Text, tool requests, or both',
      cost: 'Nearly all of the price of a turn',
      risk: 'the API is busy and every client retries at the same moment',
    },
    on: ['fit', 'a', 'call'],
  },
  {
    title: 'Read the reply',
    text: 'Text goes to the screen. Tool requests go on. If there are none, run the final check and end.',
    facts: {
      in: 'A stream of small pieces',
      out: 'Complete tool requests',
      risk: 'you parse half a request because the reply hit its length limit',
    },
    on: ['call', 'b', 'read'],
  },
  {
    title: 'Ask the permission rules',
    text: 'Allow, deny, or stop and ask a person. A refusal becomes a tool result, so the model can adapt.',
    facts: {
      in: 'Tool name and input',
      out: 'Allow, deny or ask',
      risk: 'people get asked so often that they approve without reading',
    },
    code: `npm test          allow
git push          ask
rm -rf /          deny`,
    on: ['read', 'c', 'gate'],
  },
  {
    title: 'Run the tool',
    text: 'In the sandbox, with a time limit. This is the only step that touches the outside world.',
    facts: {
      in: 'An approved request',
      out: 'Output and an exit code',
      cost: 'Usually the slowest step after the model',
      risk: 'a command waits for input that never comes',
    },
    on: ['gate', 'd', 'run'],
  },
  {
    title: 'Trim the result',
    text: 'A 2 MB log would fill the window. Keep the start and the end, save the rest to a file, and say where it is.',
    facts: {
      in: 'The full output',
      out: 'A part that fits, and the path to the rest',
      risk: 'the error was in the middle, which was cut',
    },
    code: `> npm test
… 41,208 lines left out, see /tmp/out-17.log
FAIL cart.test.ts
Expected 49, received 0`,
    on: ['run', 'e', 'trim'],
  },
  {
    title: 'Run hooks',
    text: 'Format the changed file, run the linter, and add any complaint to the result while the change is fresh.',
    facts: {
      in: 'The change that was just made',
      out: 'Complaints, added to the result',
      risk: 'a slow hook runs after every edit',
    },
    code: `cart.ts:12  'total' is never used
Fix this before you continue.`,
    on: ['trim', 'f', 'hook'],
  },
  {
    title: 'Save and log',
    text: 'Now a crash costs one turn at most. Then the loop starts again.',
    facts: {
      in: 'The new messages',
      out: 'A checkpoint you can resume from',
      risk: 'secrets from a tool result end up in the log',
    },
    on: ['hook', 'g', 'save', 'h', 'fit'],
  },
]

export const HOOKS: readonly Variant[] = [
  {
    id: 'ask',
    name: 'Ask the model',
    example: CASES.hookAsk,
    spec: {
      height: 296,
      nodes: [
        {
          id: 'prompt',
          topic: 'system-prompt',
          label: 'Prompt: “always run\nthe linter”',
          x: 180,
          y: 36,
          w: 190,
          actor: 'code',
        },
        { id: 'model', label: 'Model edits a file', x: 180, y: 136, w: 180, actor: 'model' },
        {
          id: 'yes',
          topic: 'instructions',
          label: 'Runs the linter',
          x: 92,
          y: 260,
          w: 150,
          actor: 'model',
        },
        {
          id: 'no',
          topic: 'instructions',
          label: 'Forgets',
          x: 280,
          y: 260,
          w: 110,
          actor: 'model',
        },
      ],
      edges: [
        { id: 'a', from: 'prompt', to: 'model' },
        {
          id: 'b',
          from: 'model',
          to: 'yes',
          label: 'usually',
          via: [
            [140, 200],
            [92, 200],
          ],
          at: [84, 192],
        },
        {
          id: 'c',
          from: 'model',
          to: 'no',
          label: 'sometimes',
          via: [
            [220, 200],
            [280, 200],
          ],
          at: [284, 192],
        },
      ],
    },
    steps: [
      {
        title: 'An instruction is a strong hint',
        text: 'It works most of the time, and least of all late in a long run, when the rule is far back in the window.',
        on: ['prompt', 'a', 'model', 'b', 'c', 'yes', 'no'],
      },
    ],
  },
  {
    id: 'hook',
    name: 'Use a hook',
    example: CASES.hook,
    spec: {
      height: 296,
      nodes: [
        { id: 'model', label: 'Model edits a file', x: 180, y: 36, w: 180, actor: 'model' },
        {
          id: 'hook',
          label: 'After every edit:\nrun the linter',
          x: 180,
          y: 142,
          w: 180,
          actor: 'code',
        },
        {
          id: 'result',
          topic: 'tool-result',
          label: 'Complaints join\nthe tool result',
          x: 180,
          y: 256,
          w: 180,
          actor: 'data',
        },
      ],
      edges: [
        { id: 'a', from: 'model', to: 'hook', label: 'always' },
        { id: 'b', from: 'hook', to: 'result' },
        {
          id: 'c',
          from: 'result',
          to: 'model',
          via: [
            [44, 256],
            [44, 36],
          ],
        },
      ],
    },
    steps: [
      {
        title: 'Code does not forget',
        text: 'The harness runs the hook, so the model has no say in it. The model only sees the complaint and fixes it.',
        on: ['model', 'a', 'hook', 'b', 'result', 'c'],
      },
    ],
  },
]

export const LONG: readonly Variant[] = [
  {
    id: 'sessions',
    name: 'Session after session',
    example: CASES.sessions,
    spec: {
      height: 372,
      nodes: [
        {
          id: 'setup',
          topic: 'setup-session',
          label: 'First session\nsets things up',
          x: 94,
          y: 40,
          w: 150,
          actor: 'model',
        },
        {
          id: 'list',
          topic: 'feature-list',
          label: 'Feature list\nall “failing”',
          x: 268,
          y: 40,
          w: 140,
          actor: 'data',
        },
        {
          id: 'log',
          topic: 'progress-log',
          label: 'Progress notes\nand git history',
          x: 268,
          y: 150,
          w: 150,
          actor: 'data',
        },
        {
          id: 'work',
          topic: 'work-session',
          label: 'Next session\none feature',
          x: 94,
          y: 210,
          w: 150,
          actor: 'model',
        },
        { id: 'check', label: 'Test it like a user', x: 94, y: 330, w: 170, actor: 'code' },
        {
          id: 'commit',
          topic: 'checkpoint',
          label: 'Commit and\nmark as passing',
          x: 280,
          y: 330,
          w: 140,
          actor: 'code',
        },
      ],
      edges: [
        { id: 'a', from: 'setup', to: 'list' },
        {
          id: 'b',
          from: 'setup',
          to: 'log',
          via: [
            [94, 100],
            [230, 100],
          ],
        },
        {
          id: 'c',
          from: 'log',
          to: 'work',
          label: 'read',
          via: [
            [180, 160],
            [140, 160],
          ],
          at: [164, 152],
        },
        { id: 'd', from: 'work', to: 'check' },
        { id: 'e', from: 'check', to: 'commit' },
        { id: 'f', from: 'commit', to: 'log', label: 'update' },
      ],
    },
    steps: [
      {
        title: 'The first session only prepares',
        text: 'It writes a list of features, all marked as failing, a script that starts the app, and a first commit.',
        on: ['setup', 'a', 'list', 'b', 'log'],
      },
      {
        title: 'Each new session reads the notes',
        text: 'It has an empty window and no memory. The notes, the list and the git log tell it where the last one stopped.',
        on: ['log', 'c', 'work'],
      },
      {
        title: 'One feature, then a real test',
        text: 'Working on everything at once leaves everything half done. The agent opens the app in a browser and tries the feature as a person would.',
        on: ['work', 'd', 'check'],
      },
      {
        title: 'Leave a clean state',
        text: 'Commit, tick the feature, write a note. The next session, or a person, can take over at any time.',
        on: ['check', 'e', 'commit', 'f', 'log'],
      },
    ],
  },
  {
    id: 'roles',
    name: 'Planner, builder, tester',
    example: CASES.roles,
    spec: {
      height: 342,
      nodes: [
        { id: 'person', label: 'You, in two sentences', x: 180, y: 26, w: 200, actor: 'person' },
        {
          id: 'planner',
          label: 'Planner\nwrites the specification',
          x: 180,
          y: 112,
          w: 220,
          actor: 'model',
        },
        {
          id: 'builder',
          topic: 'work-session',
          label: 'Builder\nwrites the code',
          x: 180,
          y: 212,
          w: 180,
          actor: 'model',
        },
        {
          id: 'tester',
          topic: 'evaluator',
          label: 'Tester\nuses the app',
          x: 180,
          y: 312,
          w: 180,
          actor: 'model',
        },
      ],
      edges: [
        { id: 'a', from: 'person', to: 'planner' },
        { id: 'b', from: 'planner', to: 'builder' },
        { id: 'c', from: 'builder', to: 'tester', label: 'try this', shift: 34 },
        { id: 'd', from: 'tester', to: 'builder', label: 'these fail', shift: -34 },
      ],
    },
    steps: [
      {
        title: 'The planner thinks big',
        text: 'It turns two sentences into a full specification, but leaves out technical detail. An early wrong detail would spread into everything after it.',
        on: ['person', 'a', 'planner', 'b'],
      },
      {
        title: 'The tester is someone else',
        text: 'Agents praise their own work. A separate one, told to be strict and to click through the real app, finds what the builder missed.',
        on: ['builder', 'c', 'tester', 'd'],
      },
    ],
  },
]

export const PRUNE: SysSpec = {
  height: 380,
  nodes: [
    {
      id: 'new',
      topic: 'new-model',
      label: 'A better model comes out',
      x: 180,
      y: 28,
      w: 220,
      actor: 'world',
    },
    {
      id: 'remove',
      topic: 'ablation',
      label: 'Remove one part',
      x: 180,
      y: 116,
      w: 170,
      actor: 'code',
    },
    {
      id: 'eval',
      topic: 'evaluation',
      label: 'Run your evaluation',
      x: 180,
      y: 204,
      w: 190,
      actor: 'code',
    },
    { id: 'keep', topic: 'ablation', label: 'Put it back', x: 82, y: 300, w: 130, actor: 'code' },
    { id: 'delete', topic: 'ablation', label: 'Delete it', x: 282, y: 300, w: 120, actor: 'code' },
    {
      id: 'next',
      topic: 'ablation',
      label: 'Next part',
      x: 180,
      y: 358,
      w: 120,
      h: 34,
      actor: 'code',
    },
  ],
  edges: [
    { id: 'a', from: 'new', to: 'remove' },
    { id: 'b', from: 'remove', to: 'eval' },
    { id: 'c', from: 'eval', to: 'keep', label: 'worse', via: [[82, 204]], at: [52, 250] },
    { id: 'd', from: 'eval', to: 'delete', label: 'same', via: [[290, 204]], at: [318, 250] },
    { id: 'e', from: 'keep', to: 'next', via: [[82, 358]] },
    { id: 'f', from: 'delete', to: 'next', via: [[282, 358]] },
  ],
}

export const PRUNE_STEPS: readonly SysStep[] = [
  {
    title: 'Question every part',
    text: 'Your harness was built around an older model’s weaknesses. The new model may not have them.',
    on: ['new', 'a', 'remove'],
  },
  {
    title: 'One at a time',
    text: 'When Anthropic’s author removed a lot at once, the result got worse and nobody could tell why. Single changes gave clear answers.',
    on: ['remove', 'b', 'eval'],
  },
  {
    title: 'Let the numbers decide',
    text: 'Going from Opus 4.5 to 4.6, they could drop the fixed sprints. The planner stayed, because without it the agent built too little.',
    on: ['eval', 'c', 'keep', 'd', 'delete', 'e', 'f', 'next'],
  },
]
