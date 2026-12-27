import type { DrillTopic } from '../../components/drill/DrillDown'
import { FlowDiagram } from '../../components/FlowDiagram'
import { Tldr } from '../../components/Tldr'
import type { Inside } from '../content/inside/types'
import type { Exercise, Part } from '../types'

/** An explanation and a flow. Steps that hold more open on top of it. */
function InsideView({ inside }: { inside: Inside }) {
  return (
    <>
      <p>{inside.text}</p>
      <FlowDiagram
        title={inside.title}
        example={inside.example}
        steps={inside.steps.map(([label, detail, deeper]) => ({
          id: label,
          label,
          detail: <p>{detail}</p>,
          more: deeper && <InsideView inside={deeper} />,
        }))}
        loop={inside.loop}
      />
    </>
  )
}

/** What opens when a part of a design is clicked. */
export function partTopic(exercise: Exercise, part: Part): DrillTopic {
  const inside = exercise.inside[part.id]
  return {
    title: part.name,
    content: (
      <>
        <Tldr example={part.example}>{part.tldr}</Tldr>
        {inside && <InsideView inside={inside} />}
      </>
    ),
  }
}
