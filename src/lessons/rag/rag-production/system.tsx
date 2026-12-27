import { CASES } from './cases'
import type { ReactNode } from 'react'
import { FlowDiagram } from '../../../components/FlowDiagram'
import { INDEX_STEPS, QUERY_STEPS } from '../pipelineTopics'

interface Part {
  id: string
  name: string
  detail: ReactNode
}

/** The parts of a production RAG system, grouped by when they run. */
export const LANES: readonly { name: string; flow: boolean; parts: readonly Part[] }[] = [
  {
    name: 'When a document changes',
    flow: true,
    parts: [
      { id: 'sources', name: 'Sources', detail: <><p>Wiki, drive, tickets, code. Each has its own way to report changes and its own permissions.</p><p>Record for every source who owns it, how quickly changes must show up, and whether outsiders can write to it.</p></> },
      { id: 'queue', name: 'Queue', detail: <><p>Holds one job per changed document, so a burst of edits or a slow embedding service does not lose anything.</p><ul><li>Process the same job twice without harm. Queues do deliver twice.</li><li>After a few failed tries, move a job to a separate list and raise an alert. One broken PDF should not block the rest.</li><li>If the same document changes ten times in a minute, only the last version matters.</li></ul></> },
      { id: 'workers', name: 'Workers', detail: <><p>Run the indexing pipeline for one document at a time. Click a step to go deeper.</p><FlowDiagram title="Indexing" example={CASES.indexing} steps={INDEX_STEPS} /></> },
      { id: 'index', name: 'Index', detail: <><p>Holds text, vectors, a word index and permissions. For most teams this is one Postgres database.</p><p>It can always be rebuilt from the sources, so treat it as disposable. Practise the rebuild and know how long it takes.</p></> },
    ],
  },
  {
    name: 'When someone asks',
    flow: true,
    parts: [
      { id: 'app', name: 'App', detail: <p>Knows who is signed in, shows the answer as it is written, turns citations into links, and offers a way to say that an answer was wrong.</p> },
      { id: 'service', name: 'Answer service', detail: <><p>Runs the question pipeline. It calls everything else and decides what to do when a part fails.</p><FlowDiagram title="Answering" example={CASES.answering} steps={QUERY_STEPS} /></> },
      { id: 'embedder', name: 'Embedding model', detail: <p>Turns the question into a vector. It has to be exactly the model that made the stored vectors, so pin the version in both places.</p> },
      { id: 'reranker', name: 'Reranker', detail: <p>Sorts the candidates. Give it a short time limit, such as 300 ms. When it runs out, continue with the order from hybrid search.</p> },
      { id: 'model', name: 'Language model', detail: <p>Writes the answer. Keep a second model ready, and run your test questions on it before you need it. The same prompt can behave differently there.</p> },
    ],
  },
  {
    name: 'All the time',
    flow: false,
    parts: [
      { id: 'logs', name: 'Traces', detail: <><p>One record per question: the question, its rewritten form, the ids and scores at every stage, versions of model and prompt, times and the answer.</p><p>With it, you can explain any answer. Without it, you can only guess.</p></> },
      { id: 'evals', name: 'Tests', detail: <><p>Run your test questions on every change of prompt, model, chunking or index settings, just like unit tests.</p><FlowDiagram title="From idea to release" example={CASES.release} steps={[
        { id: 'change', label: 'Change one thing', detail: <p>If you change two, you will not know which one helped.</p> },
        { id: 'offline', label: 'Run the test set', detail: <p>Compare search metrics first. They are cheap, exact and quick to run.</p> },
        { id: 'small', label: 'Try it on a few users', detail: <p>Send 5% of the questions to the new version, and compare feedback and declined answers.</p> },
        { id: 'learn', label: 'Collect failures', detail: <p>Read bad answers every week. Each one becomes a test question.</p> },
      ]} loop={{ from: 3, to: 0, label: 'every week' }} /></> },
      { id: 'alerts', name: 'Alerts', detail: <><p>Most RAG failures raise no error. Watch for these instead:</p><ul><li>The age of the oldest change waiting to be indexed</li><li>The share of questions without a good passage</li><li>The share of answers without a citation</li><li>Average reranker score, day by day</li><li>Tokens and cost per question</li></ul></> },
    ],
  },
]

/** What happens when one part is down. */
export const OUTAGES: readonly { id: string; name: string; affects: readonly string[]; effect: string; plan: string }[] = [
  { id: 'queue', name: 'The queue stops', affects: ['workers', 'index'], effect: 'Nothing, at first. Answers slowly go out of date, and deleted documents are still quoted.', plan: 'An alert on the age of the oldest waiting change. No error will tell you.' },
  { id: 'embedder', name: 'The embedding model is down', affects: ['service', 'workers'], effect: 'Vector search stops for questions, and new documents wait. Keyword search still works.', plan: 'Continue with keyword search alone, and mark the trace as degraded so that quality numbers stay honest.' },
  { id: 'reranker', name: 'The reranker is slow', affects: ['service'], effect: 'With a time limit, answers get slightly worse. Without one, every answer is slow.', plan: 'A short time limit, then use the order from hybrid search.' },
  { id: 'index', name: 'The index is down', affects: ['service', 'app'], effect: 'No search at all.', plan: 'Say so, and link to the normal search page. Never let the model answer from memory instead, because that looks exactly like a real answer.' },
  { id: 'model', name: 'The language model is down', affects: ['service', 'app'], effect: 'Search still works, but nobody writes the answer.', plan: 'Switch to a second model that you have tested, or show the passages found. A list of the right pages is already useful.' },
]
