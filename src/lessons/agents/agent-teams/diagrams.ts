import type { SysSpec, SysStep, Variant } from '../../../components/diagrams/SystemDiagram'
import { CASES } from './cases'

export const PLANNING: readonly Variant[] = [
  {
    id: 'react',
    name: 'Step by step',
    example: CASES.react,
    spec: {
      height: 280,
      nodes: [
        {
          id: 'think',
          topic: 'react-loop',
          label: 'Think\nwhat do I need next?',
          x: 180,
          y: 36,
          w: 200,
          actor: 'model',
        },
        {
          id: 'act',
          topic: 'tool',
          label: 'Act\ncall a tool',
          x: 280,
          y: 200,
          w: 130,
          actor: 'world',
        },
        {
          id: 'observe',
          topic: 'tool-result',
          label: 'Observe\nread the result',
          x: 88,
          y: 200,
          w: 150,
          actor: 'data',
        },
      ],
      edges: [
        { id: 'a', from: 'think', to: 'act' },
        { id: 'b', from: 'act', to: 'observe' },
        { id: 'c', from: 'observe', to: 'think' },
      ],
    },
    steps: [
      {
        title: 'Decide only the next step',
        text: 'This is the basic loop, known as ReAct after a paper from 2022. It adapts to every result, but over a long run it can lose sight of the goal.',
        on: ['think', 'a', 'act', 'b', 'observe', 'c'],
      },
    ],
  },
  {
    id: 'plan',
    name: 'Plan first',
    example: CASES.plan,
    spec: {
      height: 372,
      nodes: [
        { id: 'plan', label: 'Write a plan', x: 180, y: 28, w: 160, actor: 'model' },
        {
          id: 'person',
          topic: 'plan-review',
          label: 'Person reads it',
          x: 180,
          y: 114,
          w: 160,
          actor: 'person',
        },
        {
          id: 'work',
          topic: 'agent-loop',
          label: 'Do the next step',
          x: 180,
          y: 200,
          w: 170,
          actor: 'model',
        },
        {
          id: 'tick',
          topic: 'todo-list',
          label: 'Tick it off,\nadjust the rest',
          x: 180,
          y: 296,
          w: 170,
          actor: 'data',
        },
        { id: 'done', label: 'Done', x: 314, y: 352, w: 80, h: 36, actor: 'code', topic: 'check' },
      ],
      edges: [
        { id: 'a', from: 'plan', to: 'person' },
        { id: 'b', from: 'person', to: 'work', label: 'approve' },
        {
          id: 'x',
          from: 'person',
          to: 'plan',
          label: 'change it',
          via: [
            [44, 114],
            [44, 28],
          ],
          at: [52, 76],
        },
        { id: 'c', from: 'work', to: 'tick', shift: 40 },
        { id: 'd', from: 'tick', to: 'work', label: 'next', shift: -40 },
        { id: 'e', from: 'tick', to: 'done', via: [[314, 296]] },
      ],
    },
    steps: [
      {
        title: 'Think before touching anything',
        text: 'The agent looks around with read-only tools and writes down the steps. Mistakes are cheapest here.',
        on: ['plan'],
      },
      {
        title: 'The best moment for a person',
        text: 'Reading ten lines of plan takes a minute. Reviewing 800 lines of code built on a wrong idea takes an hour.',
        on: ['plan', 'a', 'person', 'x', 'b'],
      },
      {
        title: 'The plan stays in view',
        text: 'After each step the agent rewrites its list. That puts the goal at the end of the window again, where the model notices it best.',
        on: ['work', 'c', 'tick', 'd'],
      },
      {
        title: 'A plan may change',
        text: 'If step 3 shows that step 5 is wrong, change step 5. A plan that nobody may touch is a workflow.',
        on: ['tick', 'd', 'work', 'e', 'done'],
      },
    ],
  },
]

const worker = (id: string, label: string, x: number) => ({
  id,
  topic: 'subagent',
  label,
  x,
  y: 150,
  w: 104,
  actor: 'model' as const,
})

export const SHAPES: readonly Variant[] = [
  {
    id: 'lead',
    name: 'Lead and workers',
    example: CASES.lead,
    spec: {
      height: 312,
      nodes: [
        {
          id: 'lead',
          topic: 'orchestrator',
          label: 'Lead\nsplits the question',
          x: 180,
          y: 38,
          w: 190,
          actor: 'model',
        },
        worker('w1', 'Worker\nprices', 62),
        worker('w2', 'Worker\nreviews', 180),
        worker('w3', 'Worker\nlaws', 298),
        {
          id: 'answer',
          topic: 'orchestrator',
          label: 'Lead writes\nthe answer',
          x: 180,
          y: 274,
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
          to: 'answer',
          via: [
            [62, 212],
            [180, 212],
          ],
        },
        { id: '5', from: 'w2', to: 'answer' },
        {
          id: '6',
          from: 'w3',
          to: 'answer',
          via: [
            [298, 212],
            [180, 212],
          ],
        },
      ],
    },
    steps: [
      {
        title: 'Good for wide questions',
        text: 'Research splits into independent directions. In Anthropic’s internal test, a lead with workers beat a single agent by 90%.',
        on: ['lead', '1', '2', '3', 'w1', 'w2', 'w3'],
      },
      {
        title: 'Only summaries come back',
        text: 'Each worker may read 50 pages and return one. The lead’s window stays free for thinking.',
        on: ['w1', 'w2', 'w3', '4', '5', '6', 'answer'],
      },
    ],
  },
  {
    id: 'reviewer',
    name: 'Maker and reviewer',
    example: CASES.reviewer,
    spec: {
      height: 250,
      nodes: [
        {
          id: 'maker',
          topic: 'agent-loop',
          label: 'Maker\nwrites the change',
          x: 180,
          y: 38,
          w: 180,
          actor: 'model',
        },
        {
          id: 'reviewer',
          topic: 'evaluator',
          label: 'Reviewer\nstarts from zero',
          x: 180,
          y: 206,
          w: 180,
          actor: 'model',
        },
      ],
      edges: [
        { id: 'a', from: 'maker', to: 'reviewer', label: 'the change', shift: 36 },
        { id: 'b', from: 'reviewer', to: 'maker', label: 'problems', shift: -36 },
      ],
    },
    steps: [
      {
        title: 'Good for quality',
        text: 'The reviewer gets the change but not the maker’s reasoning. That is an advantage: it does not inherit the same blind spots.',
        on: ['maker', 'a', 'reviewer', 'b'],
      },
    ],
  },
  {
    id: 'handoff',
    name: 'Handoff',
    example: CASES.handoff,
    spec: {
      height: 300,
      nodes: [
        { id: 'person', label: 'Customer', x: 70, y: 150, w: 110, actor: 'person' },
        {
          id: 'front',
          topic: 'handoff',
          label: 'Front desk\nagent',
          x: 266,
          y: 44,
          w: 140,
          actor: 'model',
        },
        {
          id: 'refund',
          topic: 'handoff',
          label: 'Refund agent\nown tools',
          x: 266,
          y: 250,
          w: 150,
          actor: 'model',
        },
      ],
      edges: [
        { id: 'a', from: 'person', to: 'front', via: [[70, 44]] },
        { id: 'b', from: 'front', to: 'refund', label: 'hands over' },
        { id: 'c', from: 'refund', to: 'person', via: [[70, 250]] },
      ],
    },
    steps: [
      {
        title: 'Good for separate duties',
        text: 'One agent passes the whole conversation to another, which takes over. Only the refund agent has the refund tool, so the front desk cannot misuse it.',
        on: ['person', 'a', 'front', 'b', 'refund', 'c'],
      },
    ],
  },
  {
    id: 'peers',
    name: 'Between companies',
    example: CASES.peers,
    spec: {
      height: 270,
      frames: [
        { label: 'You', x: 6, y: 6, w: 160, h: 258 },
        { label: 'Travel company', x: 194, y: 6, w: 160, h: 258 },
      ],
      nodes: [
        {
          id: 'mine',
          topic: 'agent-loop',
          label: 'Your agent',
          x: 86,
          y: 130,
          w: 120,
          actor: 'model',
        },
        {
          id: 'card',
          topic: 'a2a',
          label: 'Agent card\nwhat it can do',
          x: 274,
          y: 76,
          w: 144,
          actor: 'data',
        },
        {
          id: 'theirs',
          topic: 'a2a',
          label: 'Their agent',
          x: 274,
          y: 200,
          w: 130,
          actor: 'model',
        },
      ],
      edges: [
        {
          id: 'a',
          from: 'card',
          to: 'mine',
          via: [
            [180, 76],
            [180, 118],
            [170, 118],
          ],
        },
        { id: 'b', from: 'mine', to: 'theirs', via: [[86, 200]] },
      ],
    },
    steps: [
      {
        title: 'Good for services you do not own',
        text: 'The A2A protocol lets an agent find another one and give it a task, without seeing its tools or prompts. MCP connects an agent to tools, and A2A connects it to other agents.',
        on: ['card', 'a', 'mine', 'b', 'theirs'],
      },
    ],
  },
]

export const CONFLICT: SysSpec = {
  height: 344,
  nodes: [
    {
      id: 'lead',
      topic: 'orchestrator',
      label: '“Build a Flappy Bird clone”',
      x: 180,
      y: 28,
      w: 230,
      actor: 'model',
    },
    {
      id: 'one',
      topic: 'subagent',
      label: 'Agent 1\nthe background',
      x: 90,
      y: 132,
      w: 150,
      actor: 'model',
    },
    {
      id: 'two',
      topic: 'subagent',
      label: 'Agent 2\nthe bird',
      x: 270,
      y: 132,
      w: 150,
      actor: 'model',
    },
    {
      id: 'mario',
      topic: 'implicit-decision',
      label: 'Super Mario\nlandscape',
      x: 90,
      y: 232,
      w: 150,
      actor: 'data',
    },
    {
      id: 'bird',
      topic: 'implicit-decision',
      label: 'A bird in\nanother style',
      x: 270,
      y: 232,
      w: 150,
      actor: 'data',
    },
    {
      id: 'merge',
      topic: 'single-writer',
      label: 'They do not fit together',
      x: 180,
      y: 318,
      w: 220,
      actor: 'code',
    },
  ],
  edges: [
    { id: 'a', from: 'lead', to: 'one' },
    { id: 'b', from: 'lead', to: 'two' },
    { id: 'c', from: 'one', to: 'mario' },
    { id: 'd', from: 'two', to: 'bird' },
    { id: 'e', from: 'mario', to: 'merge' },
    { id: 'f', from: 'bird', to: 'merge' },
  ],
}

export const CONFLICT_STEPS: readonly SysStep[] = [
  {
    title: 'Split between two agents',
    text: 'It looks sensible: one draws the world, the other draws the hero.',
    on: ['lead', 'a', 'b', 'one', 'two'],
  },
  {
    title: 'Each decides alone',
    text: 'Every action contains small decisions about style, size and speed. Neither agent can see what the other decided.',
    on: ['one', 'c', 'mario', 'two', 'd', 'bird'],
  },
  {
    title: 'The pieces clash',
    text: 'Someone now has to repair it, often with more effort than doing it once. The example comes from Cognition, the makers of Devin.',
    on: ['mario', 'e', 'bird', 'f', 'merge'],
  },
  {
    title: 'The rule that follows',
    text: 'Let several agents read, search and review, and let one agent write. In 2026 Cognition still reports that this is the setup that works.',
    on: ['merge'],
  },
]
