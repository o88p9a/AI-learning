import { useState } from 'react'
import { ActorKey, SysCanvas, type SysSpec } from '../../../components/diagrams/SystemDiagram'
import {
  boxOf,
  LINE_HEIGHT,
  type Actor,
  type SysEdge,
  type SysNode,
} from '../../../components/diagrams/geometry'
import { DiagramFrame } from '../../../components/diagrams/DiagramFrame'
import { caseStep, type RealCase } from '../../../components/diagrams/realCase'
import { StepDetail, Stepper } from '../../../components/diagrams/Stepper'
import { usePlayer } from '../../../components/diagrams/usePlayer'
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

/**
 * A small diagram inside a topic. `back` names the reason to start again at the top. Its real case
 * has one step for each row of boxes.
 */
export function Picture({
  title,
  rows,
  back,
  example,
}: {
  title: string
  rows: readonly Row[]
  back?: string
  example: RealCase
}) {
  const spec = layOut(rows, back)
  const actors = [...new Set(rows.flat().map(([, actor]) => actor))]
  return (
    <DiagramFrame title={title} example={example} className="picture">
      {(view) =>
        view === 'idea' ? (
          <Whole title={title} spec={spec} actors={actors} back={back} />
        ) : (
          <RowByRow title={title} spec={spec} rows={rows} actors={actors} example={example} />
        )
      }
    </DiagramFrame>
  )
}

interface ViewProps {
  title: string
  spec: SysSpec
  actors: readonly Actor[]
}

function Whole({ title, spec, actors, back }: ViewProps & { back: string | undefined }) {
  const [round, setRound] = useState(0)
  return (
    <>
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
    </>
  )
}

/** The real case: one row at a time, with the arrows that lead into it. */
function RowByRow({
  title,
  spec,
  rows,
  actors,
  example,
}: ViewProps & { rows: readonly Row[]; example: RealCase }) {
  const steps = rows.map((_, r) => caseStep(example, r, rows.length))
  const player = usePlayer(steps.map(([name, text]) => `${name} ${text}`))
  const step = steps[player.index]
  if (!step) return null
  const [name, text, code] = step
  const row = new Set(spec.nodes.filter(({ id }) => id.startsWith(`${player.index}.`)).map(({ id }) => id))
  const into = spec.edges.filter(({ id, to }) => id !== 'back' && row.has(to)).map(({ id }) => id)
  return (
    <div className="steps">
      <div className="steps-picture" {...player.pauseOnOpen}>
        <SysCanvas spec={spec} on={[...row, ...into]} label={title} topicFor={topicFor} moving />
        <ActorKey actors={actors} />
      </div>
      <div className="steps-text">
        {steps.length > 1 && <Stepper player={player} titles={steps.map(([each]) => each)} />}
        <StepDetail title={name} text={text} code={code} />
      </div>
    </div>
  )
}
