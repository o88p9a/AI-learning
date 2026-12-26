import { useState } from 'react'
import { ActorKey, SysCanvas, type SysSpec } from '../../../components/diagrams/SystemDiagram'
import {
  boxOf,
  LINE_HEIGHT,
  type Actor,
  type SysEdge,
  type SysNode,
} from '../../../components/diagrams/geometry'
import { topicFor } from '.'

/** Label, who does it, and the topic it opens. Leave the topic out for the one being explained. */
export type Cell = readonly [label: string, actor: Actor, topic?: string]
/** One box, or several beside each other. */
export type Row = readonly Cell[]

const GAP = 34

/** Lays rows of boxes out from top to bottom, each one connected to the next. */
export function layOut(rows: readonly Row[], back?: string): SysSpec {
  const left = back ? 44 : 8
  const width = 352 - left
  let top = 10
  const placed = rows.map((row, r) => {
    const lines = Math.max(...row.map(([label]) => label.split('\n').length))
    const h = lines * LINE_HEIGHT + 24
    const y = top + h / 2
    top += h + GAP
    return row.map(([label, actor, topic], c): SysNode => ({
      id: `${r}.${c}`,
      label,
      actor,
      // Without a topic of its own, the box is what the reader is looking at already.
      topic: topic ?? '',
      x: left + (width * (c + 0.5)) / row.length,
      y,
      w: row.length === 1 ? 220 : width / row.length - 12,
      h,
    }))
  })

  const edges: SysEdge[] = []
  for (const [r, row] of placed.entries()) {
    const next = placed[r + 1]
    if (!next) continue
    const pairs =
      row.length === next.length
        ? row.map((from, c) => [from, next[c]!] as const)
        : row.flatMap((from) => next.map((to) => [from, to] as const))
    for (const [from, to] of pairs) {
      const middle = from.y + boxOf(from).h / 2 + GAP / 2
      edges.push({
        id: `${from.id}-${to.id}`,
        turn: r,
        from: from.id,
        to: to.id,
        ...(from.x !== to.x && {
          via: [
            [from.x, middle],
            [to.x, middle],
          ] as const,
        }),
      })
    }
  }

  const first = placed[0]?.[0]
  const last = placed.at(-1)?.[0]
  if (back !== undefined && first && last) {
    edges.push({
      id: 'back',
      turn: placed.length - 1,
      from: last.id,
      to: first.id,
      via: [
        [16, last.y],
        [16, first.y],
      ],
    })
  }
  return { height: top - GAP + 10, nodes: placed.flat(), edges }
}

/** A small diagram inside a topic. `back` names the reason to start again at the top. */
export function Picture({
  title,
  rows,
  back,
}: {
  title: string
  rows: readonly Row[]
  back?: string
}) {
  const spec = layOut(rows, back)
  const [round, setRound] = useState(0)
  const actors = [...new Set(rows.flat().map(([, actor]) => actor))]
  return (
    <figure className="figure picture">
      <h3>{title}</h3>
      <div className="steps-picture">
        <SysCanvas key={round} spec={spec} label={title} topicFor={topicFor} moving />
        <div className="picture-foot">
          <ActorKey actors={actors} />
          <button type="button" className="picture-replay" onClick={() => setRound(round + 1)}>
            Replay
          </button>
        </div>
      </div>
      {back && <figcaption>Around again: {back}</figcaption>}
    </figure>
  )
}
