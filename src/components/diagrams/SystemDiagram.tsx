import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ActorIcon } from './ActorIcon'
import {
  ACTOR_NAMES,
  arrow,
  boxOf,
  labelSpot,
  LINE_HEIGHT,
  route,
  WIDTH,
  type Actor,
  type SysEdge,
  type SysNode,
} from './geometry'
import { DiagramFrame, type View } from './DiagramFrame'
import { Packets } from './Packets'
import { caseStep, labelsFrom, type RealCase } from './realCase'
import { StepDetail, Stepper, type Facts } from './Stepper'
import { textOf } from './textOf'
import { useInView } from './useInView'
import { usePlayer } from './usePlayer'
import { useDrillDown, type DrillTopic } from '../drill/DrillDown'
import './diagrams.css'

/** An outline around several boxes. `x` and `y` are its top left corner. */
export interface SysFrame {
  label: string
  x: number
  y: number
  w: number
  h: number
}

export interface SysStep {
  title: string
  text: ReactNode
  /** Ids of the boxes and arrows this step lights up. Data travels the arrows in this order. */
  on: readonly string[]
  code?: string
  /** What goes in, what comes out, and what can go wrong. */
  facts?: Facts
}

export interface SysSpec {
  /** Leave out for the usual 360, which fits a phone. */
  width?: number
  height: number
  nodes: readonly SysNode[]
  edges: readonly SysEdge[]
  frames?: readonly SysFrame[]
}

interface CanvasProps {
  spec: SysSpec
  /** Lit boxes and arrows. Leave out to draw everything in its normal state. */
  on?: readonly string[] | undefined
  label: string
  /** The detail behind each box. Boxes that have one can be opened. */
  topicFor?: TopicFor | undefined
  /** Shows data moving along the lit arrows, or along all of them if nothing is lit. */
  moving?: boolean
}

/** Looks up a topic by the box's `topic`, or by its id. */
export type TopicFor = (key: string) => DrillTopic | undefined

/** Makes an SVG group act as a button that opens a topic. */
export function drillProps(topic: DrillTopic | undefined, open: (topic: DrillTopic) => void) {
  if (!topic) return {}
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': `${topic.title}, open details`,
    onClick: () => open(topic),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      open(topic)
    },
  }
}

/** The plus that marks a part you can open, on the corner of its box. */
export function DrillMark({ x, y }: { x: number; y: number }) {
  return (
    <g className="drill-mark" aria-hidden="true">
      <circle cx={x} cy={y} r={8} />
      <path d={`M${x - 4} ${y}h8M${x} ${y - 4}v8`} />
    </g>
  )
}

function Lines({ text, x, y }: { text: string; x: number; y: number }) {
  const lines = text.split('\n')
  return (
    <text x={x} y={y - ((lines.length - 1) * LINE_HEIGHT) / 2 + 5} textAnchor="middle">
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i ? LINE_HEIGHT : 0}>
          {line}
        </tspan>
      ))}
    </text>
  )
}

/**
 * When data travels each arrow. One after the other, except that arrows which split from one
 * box or meet in one box are used at the same time.
 */
export function turnsOf(edges: readonly Pick<SysEdge, 'from' | 'to' | 'turn'>[]): number[] {
  let turn = -1
  let start = 0
  return edges.map((edge, i) => {
    if (edge.turn !== undefined) return edge.turn
    const group = edges.slice(start, i)
    const together =
      group.length > 0 &&
      (group.every((other) => other.from === edge.from && other.to !== edge.to) ||
        group.every((other) => other.to === edge.to && other.from !== edge.from))
    if (!together) {
      turn += 1
      start = i
    }
    return turn
  })
}

export function SysCanvas({ spec, on, label, topicFor, moving = false }: CanvasProps) {
  const open = useDrillDown()
  const svg = useRef<SVGSVGElement>(null)
  const inView = useInView(svg)
  const nodes = new Map(spec.nodes.map((node) => [node.id, node]))
  const state = (id: string) => (on ? (on.includes(id) ? ' on' : ' off') : '')

  const lit = on
    ? on.flatMap((id) => spec.edges.filter((edge) => edge.id === id))
    : [...spec.edges].sort((a, b) => (a.turn ?? 0) - (b.turn ?? 0))
  const turns = turnsOf(lit)
  const packets = lit.flatMap((edge, i) => {
    const from = nodes.get(edge.from)
    const to = nodes.get(edge.to)
    if (!from || !to) return []
    const { path } = arrow(route(from, to, edge))
    return { id: edge.id, path, actor: from.actor ?? 'data', turn: turns[i] ?? i }
  })

  return (
    <svg
      ref={svg}
      className="sys"
      viewBox={`0 0 ${spec.width ?? WIDTH} ${spec.height}`}
      role={topicFor ? 'group' : 'img'}
      aria-label={label}
    >
      {spec.frames?.map((frame) => (
        <g key={frame.label} className="sys-frame">
          <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} rx={12} />
          <text x={frame.x + 12} y={frame.y + 21}>
            {frame.label}
          </text>
        </g>
      ))}
      {spec.edges.map((edge) => {
        const from = nodes.get(edge.from)
        const to = nodes.get(edge.to)
        if (!from || !to) return null
        const { path, head } = arrow(route(from, to, edge))
        return (
          <g
            key={edge.id}
            className={`sys-edge actor-${from.actor ?? 'data'}${state(edge.id)}${edge.dashed ? ' dashed' : ''}`}
          >
            <path className="sys-line" d={path} pathLength={edge.dashed ? undefined : 1} />
            <path className="sys-head" d={head} />
          </g>
        )
      })}
      {spec.nodes.map((node) => {
        const box = boxOf(node)
        const topic = topicFor?.(node.topic ?? node.id)
        return (
          <g
            key={node.id}
            className={`sys-node actor-${node.actor ?? 'data'}${state(node.id)}${topic ? ' opens' : ''}`}
            {...drillProps(topic, open)}
          >
            <rect x={box.x - box.w / 2} y={box.y - box.h / 2} width={box.w} height={box.h} rx={8} />
            <Lines text={node.label} x={box.x} y={box.y} />
            {node.actor && (
              <ActorIcon actor={node.actor} x={box.x - box.w / 2 + 3} y={box.y - box.h / 2 + 3} />
            )}
            {topic && <DrillMark x={box.x + box.w / 2 - 3} y={box.y - box.h / 2 + 3} />}
          </g>
        )
      })}
      {moving && <Packets packets={packets} running={inView} />}
      {spec.edges.map((edge) => {
        const from = nodes.get(edge.from)
        const to = nodes.get(edge.to)
        if (!edge.label || !from || !to) return null
        const spot = edge.at
          ? { x: edge.at[0], y: edge.at[1], anchor: 'middle' as const }
          : labelSpot(route(from, to, edge), edge.shift)
        return (
          <text
            key={edge.id}
            className={`sys-label${state(edge.id)}`}
            x={spot.x}
            y={spot.y}
            textAnchor={spot.anchor}
          >
            {edge.label}
          </text>
        )
      })}
    </svg>
  )
}

export function ActorKey({ actors }: { actors: readonly Actor[] }) {
  return (
    <ul className="actor-key">
      {actors.map((actor) => (
        <li key={actor} className={`actor-${actor}`}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <ActorIcon actor={actor} x={10} y={10} />
          </svg>
          {ACTOR_NAMES[actor]}
        </li>
      ))}
    </ul>
  )
}

const actorsIn = (spec: SysSpec): Actor[] =>
  (Object.keys(ACTOR_NAMES) as Actor[]).filter((actor) =>
    spec.nodes.some((node) => node.actor === actor),
  )

interface Props {
  title: string
  spec: SysSpec
  steps: readonly SysStep[]
  caption?: ReactNode
  /** Controls that change the diagram, shown under the title. */
  children?: ReactNode
  topicFor?: TopicFor | undefined
  /** The same steps with a real case. Its labels replace the general ones. */
  example: RealCase
  /** Names the drawing where `children` can swap it, so that a new one starts at its first step. */
  drawing?: string
}

/** The same drawing with the labels of a real case. */
export function relabel(spec: SysSpec, { names, arrows }: RealCase): SysSpec {
  const { nodes, edges, frames = [] } = spec
  const nodeName = labelsFrom(names, [...nodes.map(({ id }) => id), ...frames.map(({ label }) => label)])
  const arrowName = labelsFrom(arrows, edges.map(({ id }) => id))
  return {
    ...spec,
    nodes: nodes.map((node) => ({ ...node, label: nodeName(node.id, node.label) })),
    edges: edges.map((edge) => (edge.label ? { ...edge, label: arrowName(edge.id, edge.label) } : edge)),
    frames: frames.map((frame) => ({ ...frame, label: nodeName(frame.label, frame.label) })),
  }
}

/**
 * A drawn diagram with branches, loops and return paths. It explains itself one step at a
 * time, and its boxes open into further detail. For a plain sequence, use FlowDiagram.
 */
export function SystemDiagram({ title, example, drawing, ...rest }: Props) {
  if (rest.steps.length === 0) return null
  return (
    <DiagramFrame title={title} example={example} className="steps-box">
      {(view) => <SystemView key={drawing} view={view} title={title} example={example} {...rest} />}
    </DiagramFrame>
  )
}

function SystemView({
  view,
  title,
  spec,
  steps,
  caption,
  children,
  topicFor,
  example,
}: Omit<Props, 'drawing'> & { view: View }) {
  const real = view === 'case'
  const shown = steps.map((step, i) => {
    if (!real) return { ...step, general: undefined }
    const [name, text, code] = caseStep(example, i, steps.length)
    return { title: name, text, code, facts: undefined, on: step.on, general: step.title }
  })
  const player = usePlayer(shown.map((step) => `${step.title} ${textOf(step.text)}`))
  const step = shown[player.index]
  if (!step) return null

  return (
    <>
      {children}
      <div className="steps">
        <div className="steps-picture" {...player.pauseOnOpen}>
          <SysCanvas
            spec={real ? relabel(spec, example) : spec}
            on={step.on}
            label={title}
            topicFor={topicFor}
            moving
          />
          <ActorKey actors={actorsIn(spec)} />
        </div>
        <div className="steps-text">
          {shown.length > 1 && (
            <Stepper player={player} titles={shown.map((each) => each.title)} />
          )}
          <StepDetail
            title={step.title}
            text={step.text}
            code={step.code}
            facts={step.facts}
            general={step.general}
          />
        </div>
      </div>
      {!real && caption && <figcaption>{caption}</figcaption>}
    </>
  )
}

export interface Variant {
  id: string
  name: string
  spec: SysSpec
  steps: readonly SysStep[]
  example: RealCase
}

/** Several diagrams of the same kind, to compare one after the other. */
export function DiagramVariants({
  title,
  variants,
  caption,
  topicFor,
}: {
  title: string
  variants: readonly Variant[]
  caption?: ReactNode
  topicFor?: TopicFor
}) {
  const [id, setId] = useState(variants[0]?.id)
  const variant = variants.find((v) => v.id === id)
  if (!variant) return null
  return (
    <SystemDiagram
      title={title}
      drawing={variant.id}
      spec={variant.spec}
      steps={variant.steps}
      example={variant.example}
      caption={caption}
      topicFor={topicFor}
    >
      <div className="choice" role="group" aria-label={title}>
        {variants.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === id} onClick={() => setId(v.id)}>
            {v.name}
          </button>
        ))}
      </div>
    </SystemDiagram>
  )
}
