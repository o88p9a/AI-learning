import type { Lane, Message } from '../../../components/diagrams/SequenceDiagram'
import type { SysSpec, SysStep } from '../../../components/diagrams/SystemDiagram'
import { Flow } from '../../llm/ui'
import { CASES } from './cases'

export const LANES: readonly Lane[] = [
  { id: 'connector', label: 'Connector', actor: 'code' },
  { id: 'source', topic: 'sources', label: 'Source', actor: 'world' },
  { id: 'store', topic: 'raw', label: 'Raw copy', actor: 'data' },
]

export const MESSAGES: readonly Message[] = [
  {
    from: 'connector',
    to: 'store',
    label: 'where did I stop?',
    title: 'Read the bookmark',
    text: 'The bookmark is a position in the source’s list of changes, often called a cursor or page token. On the first run there is none, so the connector reads everything.',
    code: `cursor("wiki")  →  "chg_88120"`,
  },
  {
    from: 'connector',
    to: 'source',
    label: 'changes since 88120',
    title: 'Ask for changes',
    text: 'A read-only account asks for everything that happened after the bookmark, one page of results at a time.',
    code: `GET /changes?since=chg_88120&limit=100`,
    more: (
      <Flow
        title="When the source says “too many requests”"
        example={CASES.tooMany}
        steps={[
          ['Stop', 'The reply has status 429 and often a header that says how long to wait.'],
          [
            'Wait',
            'As long as the header says. Without one, double the pause each time and add a random bit, so that your workers do not all return at once.',
          ],
          ['Go on', 'From the same bookmark. Nothing was lost, because it was not moved.'],
        ]}
      />
    ),
  },
  {
    from: 'source',
    to: 'connector',
    label: '2 edits, 1 deletion',
    title: 'The source answers',
    reply: true,
    text: 'Each entry says what happened to which document. A deletion has no text, only an id. The reply also contains the next bookmark.',
    code: `{ "changes": [
    { "id": "p-12", "type": "edited" },
    { "id": "p-40", "type": "edited" },
    { "id": "p-31", "type": "deleted" } ],
  "next": "chg_88123" }`,
  },
  {
    from: 'connector',
    to: 'source',
    label: 'pages 12 and 40',
    title: 'Fetch the documents',
    text: 'Now the text, together with the list of who may read it. If the page has vanished in the meantime, treat it as deleted.',
    code: `GET /pages/p-12?include=body,permissions`,
  },
  {
    from: 'connector',
    to: 'connector',
    label: 'common format',
    title: 'Translate',
    text: 'The connector turns the page into the record that all sources share. This is the only place that knows how this source looks.',
  },
  {
    from: 'connector',
    to: 'store',
    label: 'documents + 88123',
    title: 'Save everything together',
    text: 'Documents and bookmark go into one transaction. If the bookmark were saved first and the program then crashed, these changes would be lost for good, and nothing would show it.',
    code: `BEGIN;
UPSERT p-12, p-40;  DELETE p-31;
UPDATE cursors SET value = 'chg_88123';
COMMIT;`,
    more: (
      <Flow
        title="Crash in the wrong moment"
        example={CASES.crash}
        steps={[
          [
            'Saved first: the bookmark',
            'The program crashes before the documents are written. The next run starts after them. They are gone until someone edits them again.',
          ],
          [
            'Saved first: the documents',
            'The program crashes before the bookmark moves. The next run reads them again and writes the same thing twice. That is harmless.',
          ],
          [
            'Saved together',
            'Neither case can happen. If your stores cannot share a transaction, save the documents first.',
          ],
        ]}
      />
    ),
  },
]

export const STAGES: SysSpec = {
  height: 452,
  nodes: [
    { id: 'sources', label: 'Sources', x: 100, y: 32, w: 130, actor: 'world' },
    { id: 'raw', label: 'Raw copy', x: 100, y: 118, w: 130, actor: 'data' },
    { id: 'parse', label: 'Extract text', x: 100, y: 204, w: 130, actor: 'code' },
    { id: 'pages', topic: 'curate', label: 'Curated pages', x: 100, y: 290, w: 140, actor: 'data' },
    { id: 'passages', label: 'Cut and embed', x: 100, y: 376, w: 140, actor: 'code' },
    { id: 'index', label: 'Search\nindex', x: 292, y: 376, w: 100, actor: 'data' },
    { id: 'access', label: 'Permissions', x: 292, y: 118, w: 120, actor: 'data' },
  ],
  edges: [
    { id: 'a', from: 'sources', to: 'raw' },
    { id: 'b', from: 'raw', to: 'parse' },
    { id: 'c', from: 'parse', to: 'pages' },
    { id: 'd', from: 'pages', to: 'passages' },
    { id: 'e', from: 'passages', to: 'index' },
    { id: 'f', from: 'sources', to: 'access', via: [[292, 32]] },
    { id: 'g', from: 'access', to: 'index' },
  ],
}

export const STAGES_STEPS: readonly SysStep[] = [
  {
    title: 'Someone edits one page',
    text: 'That page goes through all the stages, and only its changed passages are embedded again. Seconds of work.',
    on: ['sources', 'a', 'raw', 'b', 'parse', 'c', 'pages', 'd', 'passages', 'e', 'index'],
  },
  {
    title: 'You improve the extraction',
    text: 'Run it over the raw copy. No source has to be asked, so rate limits do not matter. Pages whose text stays the same stop at the next stage.',
    on: ['raw', 'b', 'parse', 'c', 'pages', 'd', 'passages', 'e', 'index'],
  },
  {
    title: 'You change the passage size',
    text: 'Start from the curated pages. All passages change, so all of them are embedded again.',
    on: ['pages', 'd', 'passages', 'e', 'index'],
  },
  {
    title: 'You switch the embedding model',
    text: 'The same work as a new passage size. Build the new index beside the old one, because vectors of two models cannot be compared.',
    on: ['passages', 'e', 'index'],
  },
  {
    title: 'Someone loses access',
    text: 'The text stays the same, so no fingerprint changes and none of the other stages would notice. Permissions take their own, faster way.',
    on: ['sources', 'f', 'access', 'g', 'index'],
  },
]
