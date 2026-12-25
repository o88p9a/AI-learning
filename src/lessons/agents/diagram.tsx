import type { ComponentProps } from 'react'
import { SequenceDiagram } from '../../components/diagrams/SequenceDiagram'
import { DiagramVariants, SystemDiagram } from '../../components/diagrams/SystemDiagram'
import { topicFor } from './topics'

/** The shared diagrams, with every part linked to the agent topics. */
export const Diagram = (props: ComponentProps<typeof SystemDiagram>) => (
  <SystemDiagram {...props} topicFor={topicFor} />
)

export const Compare = (props: ComponentProps<typeof DiagramVariants>) => (
  <DiagramVariants {...props} topicFor={topicFor} />
)

export const Sequence = (props: ComponentProps<typeof SequenceDiagram>) => (
  <SequenceDiagram {...props} topicFor={topicFor} />
)
