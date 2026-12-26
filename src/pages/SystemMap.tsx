import { useState } from 'react'
import { useDrillDown } from '../components/drill/DrillDown'
import { PATH_LESSONS } from '../lessons/path'
import { findLesson } from '../lessons/registry'
import { INSIDE } from './partTopics'

interface Part {
  id: keyof typeof INSIDE
  name: string
  text: string
  lessons: readonly string[]
}

const PARTS = {
  user: {
    id: 'user',
    name: 'You',
    text: 'You ask for something in plain language. Everything else exists to turn that into a useful answer or action.',
    lessons: ['what-is-an-llm', 'prompts-and-context'],
  },
  harness: {
    id: 'harness',
    name: 'Agent harness',
    text: 'Ordinary code around the model. It builds the prompt, calls the model, runs the tools the model asks for, and repeats until the task is done.',
    lessons: ['agents', 'agent-harness', 'agent-context', 'agent-safety'],
  },
  model: {
    id: 'model',
    name: 'Language model',
    text: 'Reads everything in the prompt and predicts the reply, one token at a time. It remembers nothing between calls.',
    lessons: ['what-is-an-llm', 'tokens-and-embeddings', 'attention', 'sampling'],
  },
  retrieval: {
    id: 'retrieval',
    name: 'Retrieval',
    text: 'Searches your documents for relevant passages and adds them to the prompt, so the model can answer from facts it was never trained on.',
    lessons: ['rag', 'knowledge-base', 'rag-chunking', 'rag-search'],
  },
  tools: {
    id: 'tools',
    name: 'Tools',
    text: 'Functions the model may ask for, such as running a query or sending a message. The harness decides whether to run them and returns the result.',
    lessons: ['agent-tools', 'agent-mcp', 'agent-safety'],
  },
} satisfies Record<keyof typeof INSIDE, Part>

/** How the pieces of an AI system fit together. Each part leads to its lessons. */
export function SystemMap() {
  const [selected, setSelected] = useState<Part>(PARTS.model)
  const openTopic = useDrillDown()

  const open = (p: Part) => {
    setSelected(p)
    openTopic({
      title: p.name,
      content: (
        <>
          <p>{p.text}</p>
          {INSIDE[p.id]}
          <h3>Lessons about this</h3>
          <PartLessons ids={p.lessons} />
        </>
      ),
    })
  }

  const part = (p: Part) => (
    <button
      type="button"
      className="drillable"
      aria-pressed={p.id === selected.id}
      onClick={() => open(p)}
    >
      {p.name}
    </button>
  )

  return (
    <section className="map" aria-labelledby="map-title">
      <div className="prose">
        <h2 id="map-title">The whole system on one map</h2>
        <p>Select a part to open it. Steps marked with a plus open further.</p>
      </div>
      <div className="map-layout">
        <div className="map-diagram">
          {part(PARTS.user)}
          <span className="map-wire" aria-hidden="true">
            <span>request</span>
            <span>answer</span>
          </span>
          <div className="map-hub">
            {part(PARTS.harness)}
            <span className="map-wire" aria-hidden="true">
              <span>prompt</span>
              <span>reply</span>
            </span>
            {part(PARTS.model)}
            <span className="map-wire" aria-hidden="true">
              <span>query</span>
              <span>passages</span>
            </span>
            {part(PARTS.retrieval)}
            <span className="map-wire" aria-hidden="true">
              <span>call</span>
              <span>result</span>
            </span>
            {part(PARTS.tools)}
          </div>
        </div>
        <div className="map-detail" role="status">
          <h3>{selected.name}</h3>
          <p>{selected.text}</p>
          <PartLessons ids={selected.lessons} />
        </div>
      </div>
    </section>
  )
}

function PartLessons({ ids }: { ids: readonly string[] }) {
  return (
    <ul className="part-lessons">
      {PATH_LESSONS.filter((lesson) => ids.includes(lesson.id)).map(({ id, title }) => (
        <li key={id}>
          {findLesson(id) ? (
            <a href={`#/${id}`}>{title}</a>
          ) : (
            <span className="planned">{title} (planned)</span>
          )}
        </li>
      ))}
    </ul>
  )
}
