import { CASES } from './cases'
import type { SysSpec, SysStep, Variant } from '../../../components/diagrams/SystemDiagram'

export const FIT: SysSpec = {
  height: 414,
  nodes: [
    {
      id: 'turn',
      topic: 'agent-loop',
      label: 'Before each model call',
      x: 180,
      y: 28,
      w: 210,
      actor: 'code',
    },
    { id: 'full', topic: 'window', label: 'Over 80% full?', x: 180, y: 114, w: 160, actor: 'code' },
    {
      id: 'clear',
      topic: 'clearing',
      label: 'Clear old\ntool results',
      x: 180,
      y: 206,
      w: 160,
      actor: 'code',
    },
    {
      id: 'enough',
      topic: 'window',
      label: 'Enough space now?',
      x: 180,
      y: 298,
      w: 180,
      actor: 'code',
    },
    {
      id: 'compact',
      topic: 'compaction',
      label: 'Summarise and\nstart fresh',
      x: 180,
      y: 384,
      w: 160,
      actor: 'model',
    },
    { id: 'model', label: 'Call the\nmodel', x: 48, y: 206, w: 88, h: 70, actor: 'model' },
  ],
  edges: [
    { id: 'a', from: 'turn', to: 'full' },
    { id: 'b', from: 'full', to: 'clear', label: 'yes' },
    { id: 'c', from: 'clear', to: 'enough' },
    { id: 'd', from: 'enough', to: 'compact', label: 'no' },
    { id: 'n1', from: 'full', to: 'model', label: 'no', via: [[48, 114]] },
    { id: 'n2', from: 'enough', to: 'model', label: 'yes', via: [[62, 298]] },
    { id: 'n3', from: 'compact', to: 'model', via: [[30, 384]] },
  ],
}

export const FIT_STEPS: readonly SysStep[] = [
  {
    title: 'Most turns need nothing',
    text: 'Count the tokens and carry on. Leave some room, because the reply has to fit in the window too.',
    facts: {
      in: 'The token count of the conversation',
      out: 'The same conversation',
      risk: 'you count only the messages and forget the tool descriptions',
    },
    on: ['turn', 'a', 'full', 'n1', 'model'],
  },
  {
    title: 'First, drop what was already used',
    text: 'A file the agent read 20 turns ago is usually dead weight. Clear the content but keep the note that it was read, so the agent can open it again.',
    facts: {
      in: 'Old tool results',
      out: 'Short notes, such as “read config.ts”',
      cost: 'The provider’s prompt cache has to be filled again',
      risk: 'the agent still needed the file and reads it once more',
    },
    on: ['full', 'b', 'clear', 'c', 'enough', 'n2', 'model'],
  },
  {
    title: 'Then summarise',
    text: 'A model writes down the goal, decisions, open problems and changed files. The conversation continues from that summary. This is called compaction.',
    facts: {
      in: 'The whole conversation',
      out: 'A page of goals, decisions and open problems',
      cost: 'One extra model call',
      risk: 'a rule the person gave early on is missing from the summary',
    },
    on: ['enough', 'd', 'compact', 'n3', 'model'],
  },
]

export const LOOKUP: readonly Variant[] = [
  {
    id: 'upfront',
    name: 'Load everything',
    example: CASES.upfront,
    spec: {
      height: 250,
      nodes: [
        {
          id: 'docs',
          topic: 'documents',
          label: '400 pages of docs',
          x: 180,
          y: 28,
          w: 180,
          actor: 'data',
        },
        { id: 'window', label: 'Window\n90% docs', x: 180, y: 128, w: 160, actor: 'code' },
        { id: 'model', label: 'Model', x: 180, y: 222, w: 110, actor: 'model' },
      ],
      edges: [
        { id: 'a', from: 'docs', to: 'window', label: 'all of it' },
        { id: 'b', from: 'window', to: 'model' },
      ],
    },
    steps: [
      {
        title: 'Simple, until it is not',
        text: 'Fine for a few pages that every task needs. With more, the one line that matters is buried, and you pay for all of it on every turn.',
        on: ['docs', 'a', 'window', 'b', 'model'],
      },
    ],
  },
  {
    id: 'jit',
    name: 'Look it up',
    example: CASES.jit,
    spec: {
      height: 290,
      nodes: [
        {
          id: 'index',
          topic: 'documents',
          label: 'List of files\nin the prompt',
          x: 180,
          y: 36,
          w: 160,
          actor: 'code',
        },
        { id: 'model', label: 'Model', x: 180, y: 148, w: 110, actor: 'model' },
        {
          id: 'search',
          topic: 'tool',
          label: 'search and read',
          x: 180,
          y: 256,
          w: 160,
          actor: 'world',
        },
      ],
      edges: [
        { id: 'a', from: 'index', to: 'model', label: 'names only' },
        { id: 'b', from: 'model', to: 'search', label: '“refund limit”', shift: -26 },
        { id: 'c', from: 'search', to: 'model', label: '12 lines', shift: 26 },
      ],
    },
    steps: [
      {
        title: 'Start with a map',
        text: 'The prompt holds file names, links or a table of contents. That is a few hundred tokens instead of hundreds of thousands.',
        on: ['index', 'a', 'model'],
      },
      {
        title: 'Open what the task needs',
        text: 'The model searches, reads a few lines, and searches again if they were the wrong ones. This is how coding agents get around in large repositories.',
        on: ['model', 'b', 'search', 'c'],
      },
    ],
  },
  {
    id: 'skill',
    name: 'Skills',
    example: CASES.skill,
    spec: {
      height: 310,
      nodes: [
        {
          id: 'meta',
          topic: 'skill',
          label: 'Name and description\nabout 100 tokens',
          x: 180,
          y: 38,
          w: 200,
          actor: 'data',
        },
        {
          id: 'body',
          topic: 'skill',
          label: 'SKILL.md\nunder 5,000 tokens',
          x: 180,
          y: 156,
          w: 200,
          actor: 'data',
        },
        {
          id: 'files',
          topic: 'skill',
          label: 'Scripts and references\nany size',
          x: 180,
          y: 272,
          w: 200,
          actor: 'data',
        },
      ],
      edges: [
        { id: 'a', from: 'meta', to: 'body', label: 'when the task matches' },
        { id: 'b', from: 'body', to: 'files', label: 'when a step needs it' },
      ],
    },
    steps: [
      {
        title: 'Always loaded: one line',
        text: 'With 50 skills installed, the agent carries only 50 short descriptions.',
        on: ['meta'],
      },
      {
        title: 'On demand: the instructions',
        text: 'The user asks for release notes, the description matches, and the agent reads the full instructions.',
        on: ['meta', 'a', 'body'],
      },
      {
        title: 'Only if needed: the rest',
        text: 'A script can run without being read at all. Only its output enters the window.',
        on: ['body', 'b', 'files'],
      },
    ],
  },
]

export const MEMORY: SysSpec = {
  height: 390,
  frames: [
    { label: 'Monday', x: 6, y: 6, w: 348, h: 118 },
    { label: 'Tuesday, a new and empty window', x: 6, y: 254, w: 348, h: 130 },
  ],
  nodes: [
    { id: 'm1', topic: 'model', label: 'Agent works', x: 94, y: 76, w: 140, actor: 'model' },
    {
      id: 'learn',
      topic: 'memory-write',
      label: 'Learns: tests need\nport 5433',
      x: 260,
      y: 76,
      w: 164,
      actor: 'model',
    },
    {
      id: 'store',
      topic: 'memory',
      label: 'Memory file\noutside the window',
      x: 180,
      y: 190,
      w: 180,
      actor: 'data',
    },
    {
      id: 'load',
      topic: 'memory-read',
      label: 'Code puts it\nin the prompt',
      x: 94,
      y: 330,
      w: 140,
      actor: 'code',
    },
    {
      id: 'm2',
      topic: 'model',
      label: 'Agent uses\nport 5433',
      x: 268,
      y: 330,
      w: 130,
      actor: 'model',
    },
  ],
  edges: [
    { id: 'a', from: 'm1', to: 'learn' },
    { id: 'b', from: 'learn', to: 'store', label: 'write', at: [252, 150] },
    { id: 'c', from: 'store', to: 'load', label: 'read', at: [112, 236] },
    { id: 'd', from: 'load', to: 'm2' },
  ],
}

export const MEMORY_STEPS: readonly SysStep[] = [
  {
    title: 'The agent learns something',
    text: 'It lost ten minutes on a wrong port. That fact is in the conversation, which will be gone tomorrow.',
    on: ['m1', 'a', 'learn'],
  },
  {
    title: 'It writes a note',
    text: 'With an ordinary tool, into an ordinary file or database row. The model itself has not changed.',
    on: ['learn', 'b', 'store'],
  },
  {
    title: 'A new session reads it',
    text: 'Your code adds the note to the prompt, or offers a tool to search the notes when there are many.',
    on: ['store', 'c', 'load'],
  },
  {
    title: 'It looks like remembering',
    text: 'The agent gets the port right the first time. If the port changes, the note is wrong, so notes need dates and cleaning up.',
    on: ['load', 'd', 'm2'],
  },
]
