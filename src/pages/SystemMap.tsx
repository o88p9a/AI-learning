import { StepDetail, Stepper } from '../components/diagrams/Stepper'
import { DiagramFrame } from '../components/diagrams/DiagramFrame'
import { caseStep } from '../components/diagrams/realCase'
import { relabel, SysCanvas, type TopicFor } from '../components/diagrams/SystemDiagram'
import { usePlayer } from '../components/diagrams/usePlayer'
import { useMedia } from '../lib/useMedia'
import { PATH_LESSONS } from '../lessons/path'
import { findLesson } from '../lessons/registry'
import { CASES } from './cases'
import { INSIDE } from './partTopics'
import { NARROW, STEPS, WIDE } from './systemMapData'

interface Part {
  name: string
  text: string
  lessons: readonly string[]
}

const PARTS: Record<string, Part & { inside: keyof typeof INSIDE }> = {
  user: {
    inside: 'user',
    name: 'You',
    text: 'You ask for something in plain language. Everything else exists to turn that into a useful answer or action.',
    lessons: ['what-is-an-llm', 'prompting', 'context-window'],
  },
  harness: {
    inside: 'harness',
    name: 'Agent harness',
    text: 'Ordinary code around the model. It builds the prompt, calls the model, runs the tools the model asks for, and repeats until the task is done.',
    lessons: ['agents', 'agent-harness', 'agent-context', 'agent-safety'],
  },
  model: {
    inside: 'model',
    name: 'Language model',
    text: 'Reads everything in the prompt and predicts the reply, one token at a time. It remembers nothing between calls.',
    lessons: ['what-is-an-llm', 'tokens', 'embeddings', 'transformer', 'attention', 'sampling'],
  },
  retrieval: {
    inside: 'retrieval',
    name: 'Retrieval',
    text: 'Searches your documents for relevant passages and adds them to the prompt, so the model can answer from facts it was never trained on.',
    lessons: ['rag', 'rag-chunking', 'rag-search', 'knowledge-base'],
  },
  tools: {
    inside: 'tools',
    name: 'Tools',
    text: 'Functions the model may ask for, such as running a query or sending a message. The harness decides whether to run them and returns the result.',
    lessons: ['agent-tools', 'agent-mcp', 'agent-safety'],
  },
}

const topicFor: TopicFor = (id) => {
  const part = PARTS[id]
  return (
    part && {
      title: part.name,
      content: (
        <>
          <p>{part.text}</p>
          {INSIDE[part.inside]}
          <h3>Lessons about this</h3>
          <ul className="part-lessons">
            {PATH_LESSONS.filter(({ id: lesson }) => part.lessons.includes(lesson) && findLesson(lesson)).map(
              (lesson) => (
                <li key={lesson.id}>
                  <a href={`#/${lesson.id}`}>{lesson.title}</a>
                </li>
              ),
            )}
          </ul>
        </>
      ),
    }
  )
}

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true

/** One question travelling through a whole AI system. Each part opens and leads to its lessons. */
export function SystemMap() {
  return (
    <DiagramFrame
      title="One question, from start to finish"
      example={CASES.map}
      className="map"
      heading="h2"
    >
      {(view) => <MapView real={view === 'case'} />}
    </DiagramFrame>
  )
}

function MapView({ real }: { real: boolean }) {
  const wide = useMedia('(min-width: 48rem)')
  const spec = wide ? WIDE : NARROW
  const steps = STEPS.map((step, i) => {
    if (!real) return { ...step, general: undefined }
    const [title, text, code] = caseStep(CASES.map, i, STEPS.length)
    return { title, text, code, on: step.on, general: step.title }
  })
  const player = usePlayer(
    steps.map((step) => `${step.title} ${String(step.text)}`),
    // Plays by itself once, unless the reader has asked for less motion.
    !calm(),
  )
  const step = steps[player.index]
  if (!step) return null

  return (
    <>
      <div className="map-picture" {...player.pauseOnOpen}>
        <SysCanvas
          spec={real ? relabel(spec, CASES.map) : spec}
          on={step.on}
          label="The parts of an AI system"
          topicFor={topicFor}
          moving
        />
      </div>
      <Stepper player={player} titles={steps.map(({ title }) => title)} />
      <StepDetail
        title={step.title}
        text={step.text}
        code={step.code}
        general={step.general}
        quiet={player.playing}
      />
      {!real && <figcaption>Select a part of the picture to look inside it.</figcaption>}
    </>
  )
}
