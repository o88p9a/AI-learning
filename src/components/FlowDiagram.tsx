import type { ReactNode } from 'react'
import { DiagramFrame, type View } from './diagrams/DiagramFrame'
import { caseStep, type RealCase } from './diagrams/realCase'
import { textOf } from './diagrams/textOf'
import { usePlayer } from './diagrams/usePlayer'
import { FlowBody, type FlowLoop, type FlowNode, type ShownNode } from './FlowBody'

export type { FlowNode } from './FlowBody'

interface Props {
  title: string
  /** In order. Nodes in an inner array happen side by side. */
  steps: readonly (FlowNode | readonly FlowNode[])[]
  /** An arrow back from a later step to an earlier one, counted from 0. */
  loop?: FlowLoop | undefined
  caption?: ReactNode
  /** The same flow with a real case: one step for each node, in the same order. */
  example: RealCase
}

/**
 * A flow you can play, click or step through. It runs left to right where there is room and
 * top to bottom on phones, so labels never shrink.
 */
export function FlowDiagram({ title, example, ...rest }: Props) {
  return (
    <DiagramFrame title={title} example={example} className="flow">
      {(view) => <FlowView view={view} example={example} {...rest} />}
    </DiagramFrame>
  )
}

function FlowView({
  view,
  steps,
  loop,
  caption,
  example,
}: Omit<Props, 'title'> & { view: View }) {
  const general = steps.map((step) => ('id' in step ? [step] : step))
  const flat = general.flat()
  const count = flat.length
  const columns: readonly (readonly ShownNode[])[] =
    view === 'idea'
      ? general
      : general.map((column) =>
          column.map((node) => {
            const [label, text, code] = caseStep(example, flat.indexOf(node), count)
            const { id, more } = node
            return { id, more, label, detail: <p>{text}</p>, code, general: node.label }
          }),
        )
  // The position is kept when the tab changes, so one step can be compared with its example.
  const player = usePlayer(columns.flat().map((node) => `${node.label} ${textOf(node.detail)}`))
  if (count === 0) return null

  return (
    <>
      <FlowBody columns={columns} loop={loop} player={player} />
      {view === 'idea' && caption && <figcaption>{caption}</figcaption>}
    </>
  )
}
