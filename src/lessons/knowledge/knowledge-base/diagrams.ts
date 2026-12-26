import type { SysSpec, SysStep } from '../../../components/diagrams/SystemDiagram'

export const SYSTEM: SysSpec = {
  height: 592,
  frames: [{ label: 'Knowledge base', x: 4, y: 164, w: 352, h: 238 }],
  nodes: [
    {
      id: 'sources',
      label: 'Sources\nwiki, tickets, files',
      x: 110,
      y: 34,
      w: 190,
      actor: 'world',
    },
    { id: 'connector', label: 'Connectors', x: 110, y: 122, w: 130, actor: 'code' },
    { id: 'raw', label: 'Raw copy', x: 170, y: 216, w: 112, actor: 'data' },
    { id: 'curate', label: 'Extract and\ncurate', x: 94, y: 294, w: 116, actor: 'code' },
    { id: 'pages', label: 'Curated\npages', x: 246, y: 294, w: 96, actor: 'data' },
    { id: 'index', label: 'Search index', x: 246, y: 372, w: 124, actor: 'data' },
    { id: 'searchtool', label: 'Search tool', x: 246, y: 448, w: 124, actor: 'code' },
    { id: 'assistant', label: 'Assistant', x: 246, y: 526, w: 124, actor: 'model' },
    { id: 'gaps', label: 'Gap list', x: 66, y: 526, w: 96, actor: 'data' },
    { id: 'owner', label: 'Page\nowners', x: 306, y: 122, w: 90, actor: 'person' },
  ],
  edges: [
    { id: 'a', from: 'sources', to: 'connector' },
    { id: 'b', from: 'connector', to: 'raw' },
    { id: 'c', from: 'raw', to: 'curate' },
    { id: 'd', from: 'curate', to: 'pages' },
    { id: 'e', from: 'pages', to: 'index' },
    { id: 'f', from: 'index', to: 'searchtool' },
    { id: 'g', from: 'searchtool', to: 'assistant' },
    { id: 'h', from: 'assistant', to: 'gaps' },
    {
      id: 'i',
      from: 'gaps',
      to: 'owner',
      via: [
        [66, 578],
        [338, 578],
        [338, 200],
      ],
    },
    { id: 'j', from: 'owner', to: 'sources', via: [[306, 34]], label: 'fix', at: [282, 26] },
  ],
}

export const SYSTEM_STEPS: readonly SysStep[] = [
  {
    title: 'Knowledge starts somewhere else',
    text: 'People write in wikis, tickets, chats and files. Those places stay the original. You copy from them and never edit the copy.',
    facts: {
      in: 'What people write every day',
      out: 'Pages, tickets, files',
      risk: 'someone edits the copy, and the next sync overwrites it',
    },
    on: ['sources'],
  },
  {
    title: 'Connectors copy it',
    text: 'One small program per source collects new, changed and deleted documents, along with who may read them. The originals are kept in a raw copy.',
    facts: {
      in: 'A list of changes since the last run',
      out: 'Raw documents and who may read them',
      risk: 'deletions are not reported, so removed pages live on',
    },
    on: ['a', 'connector', 'b', 'raw'],
  },
  {
    title: 'Curation makes it knowledge',
    text: 'Clean text, no copies, one current version for each topic, an owner and dates. Skip this, and you have a pile of files with a search box.',
    facts: {
      in: 'Raw documents',
      out: 'One current page per topic, with an owner',
      cost: 'The largest share of the work, much of it by people',
      risk: 'two pages disagree and nobody decides',
    },
    code: `title:    Return policy
owner:    Support team
checked:  2 May
replaces: "Returns 2023", "Returns FAQ"
readers:  everyone`,
    on: ['c', 'curate', 'd', 'pages'],
  },
  {
    title: 'The index makes it findable',
    text: 'It is made from the pages and can be rebuilt at any time. Most articles about RAG begin here.',
    facts: {
      in: 'Curated pages',
      out: 'Passages, ready to search',
      cost: 'One embedding call per changed passage',
      risk: 'the index and the pages drift apart',
    },
    on: ['e', 'index', 'f', 'searchtool'],
  },
  {
    title: 'An assistant answers from it',
    text: 'So can a search page, a support tool or another agent. They all use the same search tool.',
    facts: {
      in: 'A question and the best passages',
      out: 'An answer with sources',
      cost: 'One model call per question',
      risk: 'the right page was found, but an outdated copy ranked above it',
    },
    code: `Q  How long can I return a plan?
A  Within 30 days of buying it. [1]
   [1] Return policy, checked 2 May`,
    on: ['g', 'assistant'],
  },
  {
    title: 'Questions show what is missing',
    text: 'Unanswered questions go to the people who own the subject. They fix the original, and the next sync carries it through.',
    facts: {
      in: 'Unanswered questions',
      out: 'A task for the owner of the topic',
      risk: 'the list has no owner, so it only grows',
    },
    on: ['h', 'gaps', 'i', 'owner', 'j', 'sources'],
  },
]
