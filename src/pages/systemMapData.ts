import type { SysNode, SysEdge } from '../components/diagrams/geometry'
import type { SysSpec, SysStep } from '../components/diagrams/SystemDiagram'

const EDGES: readonly SysEdge[] = [
  { id: 'question', from: 'user', to: 'harness', label: 'question' },
  { id: 'answer', from: 'harness', to: 'user', label: 'answer' },
  { id: 'prompt', from: 'harness', to: 'model', label: 'prompt' },
  { id: 'reply', from: 'model', to: 'harness', label: 'reply' },
  { id: 'query', from: 'harness', to: 'retrieval', label: 'query' },
  { id: 'passages', from: 'retrieval', to: 'harness', label: 'passages' },
  { id: 'call', from: 'harness', to: 'tools', label: 'call' },
  { id: 'result', from: 'tools', to: 'harness', label: 'result' },
]

const BACK = new Set(['answer', 'reply', 'passages', 'result'])

/** The way there runs above, or left of, the way back. */
const edges = (gap: number): SysEdge[] =>
  EDGES.map((edge) => ({ ...edge, shift: BACK.has(edge.id) ? gap : -gap }))

const place = (at: Record<string, Pick<SysNode, 'x' | 'y' | 'w' | 'h'>>, narrow = false): SysNode[] => [
  { id: 'user', label: 'You', actor: 'person', ...at.user! },
  {
    id: 'harness',
    label: narrow ? 'Agent\nharness' : 'Agent harness\nordinary code',
    actor: 'code',
    ...at.harness!,
  },
  { id: 'model', label: narrow ? 'Language\nmodel' : 'Language model', actor: 'model', ...at.model! },
  {
    id: 'retrieval',
    label: narrow ? 'Retrieval' : 'Retrieval\nyour documents',
    actor: 'data',
    ...at.retrieval!,
  },
  { id: 'tools', label: narrow ? 'Tools' : 'Tools\nyour systems', actor: 'world', ...at.tools! },
]

export const WIDE: SysSpec = {
  width: 640,
  height: 306,
  nodes: place({
    user: { x: 50, y: 153, w: 84, h: 64 },
    harness: { x: 262, y: 153, w: 140, h: 286 },
    model: { x: 542, y: 48, w: 180, h: 76 },
    retrieval: { x: 542, y: 153, w: 180, h: 76 },
    tools: { x: 542, y: 258, w: 180, h: 76 },
  }),
  edges: edges(13),
}

export const NARROW: SysSpec = {
  height: 390,
  nodes: place(
    {
      user: { x: 70, y: 30, w: 124, h: 44 },
      harness: { x: 70, y: 252, w: 124, h: 268 },
      model: { x: 290, y: 156, w: 124, h: 76 },
      retrieval: { x: 290, y: 252, w: 124, h: 76 },
      tools: { x: 290, y: 348, w: 124, h: 76 },
    },
    true,
  ),
  edges: edges(12),
}

/** One question on its way through the system, from beginning to end. */
export const STEPS: readonly SysStep[] = [
  {
    title: 'You ask a question',
    text: 'It takes two facts to answer: where this parcel is, and what the return rules say. The model knows neither.',
    on: ['user', 'question', 'harness'],
    code: 'Where is order 1042, and can I still return it?',
  },
  {
    title: 'The harness looks up the rules',
    text: 'Before it calls the model, ordinary code searches your documents and takes the passages that fit the question.',
    on: ['harness', 'query', 'retrieval', 'passages'],
    code: 'search("return order") → "Returns are free for 30 days after delivery."',
  },
  {
    title: 'It builds a prompt',
    text: 'Instructions, passages, your question and a list of tools become one long text. That text is all the model will ever see.',
    on: ['harness', 'prompt', 'model'],
    code: 'You are a support assistant…\n<source id="returns">…30 days…</source>\nTools: get_order(id)',
  },
  {
    title: 'The model asks for a tool',
    text: 'It cannot look anything up. It can only write text, and here it writes a request for your code to run.',
    on: ['model', 'reply', 'harness'],
    code: '{ "tool": "get_order", "input": { "id": 1042 } }',
  },
  {
    title: 'Your code runs it',
    text: 'The harness checks that you may see this order, calls the order system, and gets data back.',
    on: ['harness', 'call', 'tools', 'result'],
    code: '{ "status": "delivered", "on": "12 December" }',
  },
  {
    title: 'The model reads everything again',
    text: 'It remembers nothing between calls, so it gets the whole conversation again with the result at the end. Now it has both facts.',
    on: ['harness', 'prompt', 'model', 'reply'],
    code: '…everything from before\n<result>delivered, 12 December</result>',
  },
  {
    title: 'You get an answer',
    text: 'There is no further tool request, so the loop ends. The source is named, so you can check it.',
    on: ['harness', 'answer', 'user'],
    code: 'It arrived on 12 December. You can return it for free until 11 January. [returns]',
  },
]
