import { useRef, type ReactNode } from 'react'
import { ActorIcon } from './ActorIcon'
import { arrow, WIDTH, type Actor } from './geometry'
import { useDrillDown } from '../drill/DrillDown'
import { DrillMark, drillProps, type TopicFor } from './SystemDiagram'
import { DiagramFrame, type View } from './DiagramFrame'
import { Packets } from './Packets'
import { caseStep, labelsFrom, type RealCase } from './realCase'
import { FactList, StepDetail, Stepper, type Facts } from './Stepper'
import { textOf } from './textOf'
import { useInView } from './useInView'
import { usePlayer } from './usePlayer'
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
  /** What goes in, what comes out, and what can go wrong. */
  facts?: Facts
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
      <FactList facts={message.facts} />
      {message.more}
    </>
  )
}

interface Props {
  title: string
  lanes: readonly Lane[]
  messages: readonly Message[]
  caption?: ReactNode
  /** Controls that change the diagram, shown under the title. */
  children?: ReactNode
  topicFor?: TopicFor
  /** The same messages in a real case. Its labels replace the general ones. */
  example: RealCase
}

/** Who sends what to whom, in order from top to bottom. */
export function SequenceDiagram({ title, example, ...rest }: Props) {
  if (rest.messages.length === 0) return null
  return (
    <DiagramFrame title={title} example={example} className="steps-box">
      {(view) => <SequenceView view={view} title={title} example={example} {...rest} />}
    </DiagramFrame>
  )
}

interface ShownMessage extends Message {
  /** What this step is called in general, shown with a real case. */
  general?: string
}

function SequenceView({
  view,
  title,
  lanes: allLanes,
  messages: allMessages,
  caption,
  children,
  topicFor,
  example,
}: Props & { view: View }) {
  const real = view === 'case'
  const laneName = labelsFrom(example.names, allLanes.map(({ id }) => id))
  const arrowName = labelsFrom(example.arrows, allMessages.map((_, i) => String(i + 1)))
  const lanes = real
    ? allLanes.map((lane) => ({ ...lane, label: laneName(lane.id, lane.label) }))
    : allLanes
  const messages: readonly ShownMessage[] = real
    ? allMessages.map(({ from, to, label, reply, more, title: general }, i) => {
        const [title, text, code] = caseStep(example, i, allMessages.length)
        return {
          from,
          to,
          label: arrowName(String(i + 1), label),
          title,
          text,
          general,
          more,
          ...(reply && { reply }),
          ...(code && { code }),
        }
      })
    : allMessages
  const open = useDrillDown()
  const svg = useRef<SVGSVGElement>(null)
  const inView = useInView(svg)
  const player = usePlayer(messages.map((m) => `${m.title} ${textOf(m.text)}`))
  const { index } = player
  const message = messages[index]
  if (!message) return null

  const height = TOP + messages.length * ROW + 14
  const gap = WIDTH / lanes.length
  const center = (id: string) => gap * (lanes.findIndex((lane) => lane.id === id) + 0.5)
  const actorOf = (id: string): Actor => lanes.find((lane) => lane.id === id)?.actor ?? 'data'
  const draw = (m: Message, i: number) => {
    const y = TOP + i * ROW + 26
    const x1 = center(m.from)
    const x2 = center(m.to)
    const self = m.from === m.to
    const back = x1 > WIDTH / 2 ? -1 : 1
    const line = self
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
    return { ...line, x1, x2, y, self, back }
  }

  return (
    <>
      {children}
      <div className="steps">
        <div className="steps-picture" {...player.pauseOnOpen}>
          <svg
            ref={svg}
            className="sys"
            viewBox={`0 0 ${WIDTH} ${height}`}
            role="group"
            aria-label={title}
          >
            {lanes.map((lane) => {
              const topic = topicFor?.(lane.topic ?? lane.id)
              return (
                <g
                  key={lane.id}
                  className={`lane actor-${lane.actor}${
                    lane.id === message.from || lane.id === message.to ? ' on' : ''
                  }${topic ? ' opens' : ''}`}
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
                  <ActorIcon actor={lane.actor} x={center(lane.id) - gap / 2 + 8} y={5} />
                  {topic && <DrillMark x={center(lane.id) + gap / 2 - 8} y={5} />}
                </g>
              )
            })}
            {messages.map((m, i) => {
              const { path, head, x1, x2, y, self, back } = draw(m, i)
              const state = i === index ? ' on' : i > index ? ' later' : ' past'
              return (
                <g
                  key={i}
                  className={`sys-edge message opens actor-${actorOf(m.from)}${state}${m.reply ? ' dashed' : ''}`}
                  {...drillProps({ title: m.title, content: <MessageTopic message={m} /> }, open)}
                >
                  <rect className="hit" x={0} y={y - 24} width={WIDTH} height={ROW - 2} />
                  <path className="sys-line" d={path} />
                  <path className="sys-head" d={head} />
                  <g className="message-number" aria-hidden="true">
                    <circle cx={x1} cy={self ? y - 6 : y} r={9} />
                    <text x={x1} y={(self ? y - 6 : y) + 4.5} textAnchor="middle">
                      {i + 1}
                    </text>
                  </g>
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
            <Packets
              packets={[
                { id: String(index), path: draw(message, index).path, actor: actorOf(message.from), turn: 0 },
              ]}
              running={inView}
            />
          </svg>
        </div>
        <div className="steps-text">
          <Stepper player={player} titles={messages.map((m) => m.title)} />
          <StepDetail
            title={message.title}
            text={message.text}
            code={message.code}
            facts={message.facts}
            general={message.general}
          />
        </div>
      </div>
      {!real && caption && <figcaption>{caption}</figcaption>}
    </>
  )
}
