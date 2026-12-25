import { useState, type ReactNode } from 'react'
import { useDrillDown } from './drill/DrillDown'
import './FlowDiagram.css'

export interface FlowNode {
  id: string
  label: string
  /** Shown when the node is selected: what happens here, and what goes in and out. */
  detail: ReactNode
  /** Opens in a panel when the node is clicked. Can hold further diagrams. */
  more?: ReactNode
}

interface Props {
  title: string
  /** In order. Nodes in an inner array happen side by side. */
  steps: readonly (FlowNode | readonly FlowNode[])[]
  /** An arrow back from a later step to an earlier one, counted from 0. */
  loop?: { from: number; to: number; label: string }
  caption?: ReactNode
}

/**
 * A flow you can click or step through. It runs left to right where there is room and
 * top to bottom on phones, so labels never shrink.
 */
export function FlowDiagram({ title, steps, loop, caption }: Props) {
  const columns = steps.map((step) => ('id' in step ? [step] : step))
  const nodes = columns.flat()
  const [index, setIndex] = useState(0)
  const selected = nodes[index]
  const openTopic = useDrillDown()

  const click = (node: FlowNode) => {
    setIndex(nodes.indexOf(node))
    if (node.more) {
      openTopic({
        title: node.label,
        content: (
          <>
            {node.detail}
            {node.more}
          </>
        ),
      })
    }
  }

  return (
    <figure className="figure flow">
      <h3>{title}</h3>
      <div className="flow-body">
        <div className={`flow-steps ${columns.length > 5 ? 'long' : ''}`}>
          {columns.map((column, i) => (
            <div key={i} className="flow-step" style={{ '--step': i + 1 }}>
              {column.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={node === selected}
                  className={node.more ? 'drillable' : undefined}
                  onClick={() => click(node)}
                >
                  {node.label}
                </button>
              ))}
            </div>
          ))}
          {loop && (
            <div className="flow-loop" style={{ '--from': loop.to + 1, '--to': loop.from + 2 }}>
              <span>{loop.label}</span>
            </div>
          )}
        </div>
        <div className="flow-detail" role="status">
          <h4>{selected?.label}</h4>
          <div>{selected?.detail}</div>
        </div>
      </div>
      <div className="row">
        <button
          type="button"
          className="button quiet"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="button"
          disabled={index === nodes.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Next step
        </button>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
