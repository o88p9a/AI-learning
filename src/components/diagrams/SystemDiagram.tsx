import { useState, type KeyboardEvent, type ReactNode } from 'react'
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
import { StepDetail, Stepper } from './Stepper'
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
  /** Ids of the boxes and arrows this step lights up. */
  on: readonly string[]
  code?: string
}

export interface SysSpec {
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

export function SysCanvas({ spec, on, label, topicFor }: CanvasProps) {
  const open = useDrillDown()
  const nodes = new Map(spec.nodes.map((node) => [node.id, node]))
  const state = (id: string) => (on ? (on.includes(id) ? ' on' : ' off') : '')

  return (
    <svg
      className="sys"
      viewBox={`0 0 ${WIDTH} ${spec.height}`}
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
          <g key={edge.id} className={`sys-edge${state(edge.id)}${edge.dashed ? ' dashed' : ''}`}>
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
            {topic && <DrillMark x={box.x + box.w / 2 - 3} y={box.y - box.h / 2 + 3} />}
          </g>
        )
      })}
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
  topicFor?: TopicFor
}

/**
 * A drawn diagram with branches, loops and return paths. It explains itself one step at a
 * time, and its boxes open into further detail. For a plain sequence, use FlowDiagram.
 */
export function SystemDiagram({ title, spec, steps, caption, children, topicFor }: Props) {
  const [index, setIndex] = useState(0)
  const step = steps[index] ?? steps[0]
  if (!step) return null

  return (
    <figure className="figure steps-box">
      <h3>{title}</h3>
      {children}
      <div className="steps">
        <div className="steps-picture">
          <SysCanvas spec={spec} on={step.on} label={title} topicFor={topicFor} />
          <ActorKey actors={actorsIn(spec)} />
        </div>
        <div className="steps-text">
          {steps.length > 1 && <Stepper index={index} count={steps.length} onChange={setIndex} />}
          <StepDetail title={step.title} text={step.text} code={step.code} />
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

export interface Variant {
  id: string
  name: string
  spec: SysSpec
  steps: readonly SysStep[]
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
      key={id}
      title={title}
      spec={variant.spec}
      steps={variant.steps}
      caption={caption}
      {...(topicFor && { topicFor })}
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
