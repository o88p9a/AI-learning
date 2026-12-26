import type { SysSpec, SysStep } from '../../../components/diagrams/SystemDiagram'

export const GATE: SysSpec = {
  height: 446,
  nodes: [
    { id: 'change', label: 'A page changed', x: 124, y: 30, w: 160, actor: 'world' },
    { id: 'checks', label: 'Page checks', x: 124, y: 116, w: 160, actor: 'code' },
    {
      id: 'candidate',
      label: 'New version\nbeside the old one',
      x: 124,
      y: 212,
      w: 176,
      actor: 'data',
    },
    { id: 'tests', label: 'Test questions', x: 124, y: 310, w: 160, actor: 'code' },
    { id: 'live', label: 'Live version', x: 124, y: 408, w: 160, actor: 'data' },
    { id: 'owner', label: 'Page\nowner', x: 306, y: 212, w: 84, actor: 'person' },
  ],
  edges: [
    { id: 'a', from: 'change', to: 'checks' },
    { id: 'b', from: 'checks', to: 'candidate', label: 'fine' },
    { id: 'c', from: 'candidate', to: 'tests' },
    { id: 'd', from: 'tests', to: 'live', label: 'nothing broke' },
    { id: 'x', from: 'checks', to: 'owner', via: [[306, 116]], label: 'problem', at: [252, 108] },
    { id: 'y', from: 'tests', to: 'owner', via: [[306, 310]], label: 'worse', at: [252, 302] },
  ],
}

export const GATE_STEPS: readonly SysStep[] = [
  {
    title: 'Cheap checks first',
    text: 'Missing owner, a password in the text, a dead link. Rules find these in milliseconds, before anything is indexed.',
    facts: {
      in: 'A changed page',
      out: 'Passed, or a list of problems',
      cost: 'Next to nothing, so run them on every change',
    },
    on: ['change', 'a', 'checks'],
  },
  {
    title: 'Problems go back',
    text: 'The owner of the page gets the message, not the team that runs the assistant. Only the owner can fix the content.',
    facts: {
      in: 'A failed check',
      out: 'A message to the owner',
      risk: 'the page has no owner',
    },
    on: ['checks', 'x', 'owner'],
  },
  {
    title: 'Build beside the live version',
    text: 'Readers notice nothing while the new version is built and tested.',
    facts: {
      in: 'All pages that passed',
      out: 'A second index',
      cost: 'Room for two versions at once',
    },
    on: ['b', 'candidate'],
  },
  {
    title: 'Ask the test questions',
    text: 'The same questions go to both versions. What counts is which ones got worse, not the average.',
    facts: {
      in: 'The same questions for both versions',
      out: 'A list of answers that got worse',
      risk: 'the average goes up and hides one dangerous answer',
    },
    on: ['c', 'tests', 'y', 'owner'],
  },
  {
    title: 'Switch in one step',
    text: 'If nothing broke, the name “live” moves to the new version. The old one stays for a few days, so that you can go back in seconds.',
    facts: {
      in: 'A version that passed',
      out: 'Readers on the new version',
      risk: 'the old version was deleted, so there is no way back',
    },
    on: ['tests', 'd', 'live'],
  },
]

export const WIKI: SysSpec = {
  height: 402,
  nodes: [
    { id: 'raw', label: 'Raw sources\n(read only)', x: 84, y: 40, w: 136, actor: 'data' },
    { id: 'schema', label: 'House rules', x: 276, y: 40, w: 124, actor: 'person' },
    { id: 'librarian', label: 'Agent', x: 180, y: 150, w: 130, actor: 'model' },
    { id: 'review', label: 'Review', x: 292, y: 248, w: 96, actor: 'person' },
    { id: 'wiki', label: 'The wiki', x: 180, y: 340, w: 140, actor: 'data' },
  ],
  edges: [
    {
      id: 'a',
      from: 'raw',
      to: 'librarian',
      via: [
        [84, 100],
        [150, 100],
      ],
    },
    {
      id: 'b',
      from: 'schema',
      to: 'librarian',
      via: [
        [276, 100],
        [210, 100],
      ],
    },
    { id: 'c', from: 'librarian', to: 'wiki', label: 'small edits', at: [128, 252] },
    {
      id: 'd',
      from: 'librarian',
      to: 'review',
      via: [[292, 150]],
      label: 'proposes',
      at: [326, 188],
    },
    { id: 'e', from: 'review', to: 'wiki', via: [[292, 340]], label: 'accepted', at: [326, 318] },
    {
      id: 'f',
      from: 'wiki',
      to: 'librarian',
      via: [
        [40, 340],
        [40, 150],
      ],
      label: 'reads and tidies',
      at: [72, 378],
    },
  ],
}

export const WIKI_STEPS: readonly SysStep[] = [
  {
    title: 'Originals stay untouched',
    text: 'The agent may read the sources but never change them. Whatever goes wrong later, you can start again from here.',
    on: ['raw', 'a', 'librarian'],
  },
  {
    title: 'You set the rules',
    text: 'One page says which kinds of pages exist, how they are named, and that every fact needs a link to its source.',
    on: ['schema', 'b', 'librarian'],
  },
  {
    title: 'It writes the wiki',
    text: 'It summarises new sources, adds facts to existing pages and keeps the links and the index in order.',
    on: ['librarian', 'c', 'wiki'],
  },
  {
    title: 'Important changes wait',
    text: 'New numbers, rules and contradictions go to a person first, like a pull request.',
    on: ['d', 'review', 'e', 'wiki'],
  },
  {
    title: 'It reads its own work',
    text: 'To answer questions and to tidy up. This makes the wiki better over time, and it also lets a mistake spread from page to page.',
    on: ['wiki', 'f', 'librarian'],
  },
]
