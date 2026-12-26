import type { ComponentProps } from 'react'
import { SequenceDiagram } from '../../components/diagrams/SequenceDiagram'
import { SystemDiagram, type TopicFor } from '../../components/diagrams/SystemDiagram'
import { TOPICS } from './topics'
import './knowledge.css'

export { SortExercise, Sources } from '../agents/ui'
export {
  Bars,
  Figure,
  Flow,
  grouped,
  LessonLink,
  percent,
  Pick,
  Slider,
  Source,
  Toggle,
} from '../llm/ui'

const topicFor: TopicFor = (key) => {
  const topic = TOPICS[key]
  return topic && { title: topic.title, content: topic.content() }
}

/** The shared diagrams, with every part linked to a knowledge base topic. */
export const Diagram = (props: ComponentProps<typeof SystemDiagram>) => (
  <SystemDiagram {...props} topicFor={topicFor} />
)

export const Sequence = (props: ComponentProps<typeof SequenceDiagram>) => (
  <SequenceDiagram {...props} topicFor={topicFor} />
)

/** 0.5 becomes "30 minutes", 30 becomes "1 day 6 hours". */
export function duration(hours: number): string {
  if (hours < 1)
    return `${Math.round(hours * 60)} ${Math.round(hours * 60) === 1 ? 'minute' : 'minutes'}`
  const days = Math.floor(hours / 24)
  const rest = Math.round(hours % 24)
  const part = (count: number, unit: string) =>
    count ? `${count} ${unit}${count === 1 ? '' : 's'}` : ''
  return [part(days, 'day'), part(rest, 'hour')].filter(Boolean).join(' ')
}
