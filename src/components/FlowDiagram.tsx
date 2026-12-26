import type { ReactNode } from 'react'
import { FactList, Stepper, type Facts } from './diagrams/Stepper'
import { textOf } from './diagrams/textOf'
import { usePlayer } from './diagrams/usePlayer'
import { useDrillDown } from './drill/DrillDown'
import './FlowDiagram.css'

export interface FlowNode {
  id: string
  label: string
  /** Shown when the node is selected: what happens here. */
  detail: ReactNode
  /** What goes in, what comes out, what it costs and what can go wrong. */
  facts?: Facts | undefined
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
 * A flow you can play, click or step through. It runs left to right where there is room and
 * top to bottom on phones, so labels never shrink.
 */
export function FlowDiagram({ title, steps, loop, caption }: Props) {
  const columns = steps.map((step) => ('id' in step ? [step] : step))
  const nodes = columns.flat()
  const player = usePlayer(nodes.map((node) => `${node.label} ${textOf(node.detail)}`))
  const openTopic = useDrillDown()
  const selected = nodes[player.index]
  if (!selected) return null
  const current = columns.findIndex((column) => column.includes(selected))

  const open = (node: FlowNode) => {
    openTopic({
      title: node.label,
      content: (
        <>
          {node.detail}
          <FactList facts={node.facts} />
          {node.more}
        </>
      ),
    })
  }

  const click = (node: FlowNode) => {
    player.go(nodes.indexOf(node))
    if (node.more) open(node)
  }

  return (
    <figure className="figure flow">
      <h3>{title}</h3>
      <div className="flow-body">
        <div className={`flow-steps ${columns.length > 5 ? 'long' : ''}`}>
          {columns.map((column, i) => (
            <div
              key={i}
              className={`flow-step ${i < current ? 'done' : i === current ? 'current' : ''}`}
              style={{ '--step': i + 1 }}
            >
              {i > 0 && (
                <span className="flow-wire" aria-hidden="true">
                  {i === current && <span key={player.index} className="flow-dot" />}
                </span>
              )}
              {column.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={node === selected}
                  className={node.more ? 'drillable' : undefined}
                  onClick={() => click(node)}
                >
                  <span className="flow-number" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="flow-label">{node.label}</span>
                </button>
              ))}
            </div>
          ))}
          {loop && (
            <div
              className={`flow-loop ${current === loop.from ? 'current' : ''}`}
              style={{ '--from': loop.to + 1, '--to': loop.from + 2 }}
            >
              <span className="flow-loop-label">{loop.label}</span>
              {current === loop.from && <span className="flow-dot" aria-hidden="true" />}
            </div>
          )}
        </div>
        <div className="flow-side">
          {nodes.length > 1 && (
            <Stepper player={player} titles={nodes.map((node) => node.label)} />
          )}
          <div className="flow-detail" role="status">
            <h4>{selected.label}</h4>
            <div>{selected.detail}</div>
            <FactList facts={selected.facts} />
          </div>
          {selected.more && (
            <button type="button" className="chip drillable" onClick={() => open(selected)}>
              Look inside
            </button>
          )}
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
