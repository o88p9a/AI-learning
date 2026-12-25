import { useState } from 'react'
import { PATH_LESSONS } from '../lessons/path'
import { findLesson } from '../lessons/registry'

interface Part {
  id: string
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
    lessons: ['rag', 'rag-chunking', 'rag-search'],
  },
  tools: {
    id: 'tools',
    name: 'Tools',
    text: 'Functions the model may ask for, such as running a query or sending a message. The harness decides whether to run them and returns the result.',
    lessons: ['agent-tools', 'agent-mcp', 'agent-safety'],
  },
} satisfies Record<string, Part>

/** How the pieces of an AI system fit together. Each part leads to its lessons. */
export function SystemMap() {
  const [selected, setSelected] = useState<Part>(PARTS.model)
  const part = (p: Part) => (
    <button
      type="button"
      className={`map-${p.id}`}
      aria-pressed={p.id === selected.id}
      onClick={() => setSelected(p)}
    >
      {p.name}
    </button>
  )

  return (
    <section className="map" aria-labelledby="map-title">
      <div className="prose">
        <h2 id="map-title">The whole system on one map</h2>
        <p>Select a part to see what it does and which lessons explain it.</p>
      </div>
      <div className="map-layout">
        <div className="map-diagram">
          {part(PARTS.user)}
          <span className="map-wire" aria-hidden="true">
            <span>request</span>
            <span>answer</span>
          </span>
          <div className="map-harness">
            {part(PARTS.harness)}
            <span className="map-wire" aria-hidden="true">
              <span>prompt</span>
              <span>reply</span>
            </span>
            {part(PARTS.model)}
            <div className="map-helpers">
              <div>
                <span className="map-wire" aria-hidden="true">
                  <span>query</span>
                  <span>passages</span>
                </span>
                {part(PARTS.retrieval)}
              </div>
              <div>
                <span className="map-wire" aria-hidden="true">
                  <span>call</span>
                  <span>result</span>
                </span>
                {part(PARTS.tools)}
              </div>
            </div>
          </div>
        </div>
        <div className="map-detail" role="status">
          <h3>{selected.name}</h3>
          <p>{selected.text}</p>
          <ul>
            {PATH_LESSONS.filter((lesson) => selected.lessons.includes(lesson.id)).map(
              ({ id, title }) => (
                <li key={id}>
                  {findLesson(id) ? (
                    <a href={`#/${id}`}>{title}</a>
                  ) : (
                    <span className="planned">{title} (planned)</span>
                  )}
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}
