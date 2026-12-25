import { useState, type ReactNode } from 'react'
import { arrow, WIDTH, type Actor } from './geometry'
import { useDrillDown } from '../drill/DrillDown'
import { DrillMark, drillProps, type TopicFor } from './SystemDiagram'
import { StepDetail, Stepper } from './Stepper'
import './diagrams.css'

export interface Lane {
  id: string
  label: string
  actor: Actor
  /** What opens when the lane is selected. The id is used when this is left out. */
  topic?: string
}

export interface Message {
  from: string
  /** The same lane as `from` for work that stays inside it. */
  to: string
  label: string
  title: string
  text: ReactNode
  code?: string
  reply?: boolean
  /** Shown under the explanation when the message is opened, for example another diagram. */
  more?: ReactNode
}

const TOP = 46
const ROW = 46

function MessageTopic({ message }: { message: Message }) {
  return (
    <>
      <p>{message.text}</p>
      {message.code && <pre className="payload">{message.code}</pre>}
      {message.more}
    </>
  )
}

/** Who sends what to whom, in order from top to bottom. */
export function SequenceDiagram({
  title,
  lanes,
  messages,
  caption,
  children,
  topicFor,
}: {
  title: string
  lanes: readonly Lane[]
  messages: readonly Message[]
  caption?: ReactNode
  /** Controls that change the diagram, shown under the title. */
  children?: ReactNode
  topicFor?: TopicFor
}) {
  const open = useDrillDown()
  const [index, setIndex] = useState(0)
  const message = messages[index] ?? messages[0]
  if (!message) return null

  const height = TOP + messages.length * ROW + 14
  const gap = WIDTH / lanes.length
  const center = (id: string) => gap * (lanes.findIndex((lane) => lane.id === id) + 0.5)

  return (
    <figure className="figure steps-box">
      <h3>{title}</h3>
      {children}
      <div className="steps">
        <div className="steps-picture">
          <svg className="sys" viewBox={`0 0 ${WIDTH} ${height}`} role="group" aria-label={title}>
            {lanes.map((lane) => {
              const topic = topicFor?.(lane.topic ?? lane.id)
              return (
                <g
                  key={lane.id}
                  className={`lane actor-${lane.actor}${topic ? ' opens' : ''}`}
                  {...drillProps(topic, open)}
                >
                  <line x1={center(lane.id)} x2={center(lane.id)} y1={32} y2={height} />
                  <rect
                    x={center(lane.id) - gap / 2 + 4}
                    y={2}
                    width={gap - 8}
                    height={30}
                    rx={6}
                  />
                  <text x={center(lane.id)} y={22} textAnchor="middle">
                    {lane.label}
                  </text>
                  {topic && <DrillMark x={center(lane.id) + gap / 2 - 8} y={5} />}
                </g>
              )
            })}
            {messages.map((m, i) => {
              const y = TOP + i * ROW + 26
              const x1 = center(m.from)
              const x2 = center(m.to)
              const self = m.from === m.to
              const back = x1 > WIDTH / 2 ? -1 : 1
              const { path, head } = self
                ? arrow([
                    [x1, y - 6],
                    [x1 + 24 * back, y - 6],
                    [x1 + 24 * back, y + 8],
                    [x1, y + 8],
                  ])
                : arrow([
                    [x1, y],
                    [x2, y],
                  ])
              const state = i === index ? ' on' : i > index ? ' later' : ''
              return (
                <g
                  key={i}
                  className={`sys-edge message opens${state}${m.reply ? ' dashed' : ''}`}
                  {...drillProps({ title: m.title, content: <MessageTopic message={m} /> }, open)}
                >
                  <rect className="hit" x={0} y={y - 24} width={WIDTH} height={ROW - 2} />
                  <path className="sys-line" d={path} />
                  <path className="sys-head" d={head} />
                  <text
                    className="sys-label"
                    x={self ? x1 + 32 * back : (x1 + x2) / 2}
                    y={self ? y + 6 : y - 8}
                    textAnchor={self ? (back > 0 ? 'start' : 'end') : 'middle'}
                  >
                    {m.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
        <div className="steps-text">
          <Stepper index={index} count={messages.length} onChange={setIndex} />
          <StepDetail title={message.title} text={message.text} code={message.code} />
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
