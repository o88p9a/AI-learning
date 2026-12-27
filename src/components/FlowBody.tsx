import type { ReactNode } from 'react'
import { FactList, Stepper, type Facts } from './diagrams/Stepper'
import type { Player } from './diagrams/usePlayer'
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

/** A node as it is drawn, in the general flow or in a real case. */
export interface ShownNode extends FlowNode {
  /** What this step is called in general, shown with a real case. */
  general?: string | undefined
  code?: string | undefined
}

export interface FlowLoop {
  from: number
  to: number
  label: string
}

/** The boxes, arrows and controls of a flow, without its frame. */
export function FlowBody({
  columns,
  loop,
  player,
}: {
  columns: readonly (readonly ShownNode[])[]
  loop?: FlowLoop | undefined
  player: Player
}) {
  const openTopic = useDrillDown()
  const nodes = columns.flat()
  const selected = nodes[player.index]
  if (!selected) return null
  const current = columns.findIndex((column) => column.includes(selected))

  const open = (node: ShownNode) => {
    openTopic({
      title: node.general ?? node.label,
      content: (
        <>
          {node.detail}
          {node.code && <pre className="payload">{node.code}</pre>}
          <FactList facts={node.facts} />
          {node.more}
        </>
      ),
    })
  }

  const click = (node: ShownNode) => {
    player.go(nodes.indexOf(node))
    if (node.more) open(node)
  }

  return (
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
          {selected.general && <p className="case-general">In general: {selected.general}</p>}
          <h4>{selected.label}</h4>
          <div>{selected.detail}</div>
          {selected.code && <pre className="payload">{selected.code}</pre>}
          <FactList facts={selected.facts} />
        </div>
        {selected.more && (
          <button type="button" className="chip drillable" onClick={() => open(selected)}>
            Look inside
          </button>
        )}
      </div>
    </div>
  )
}
