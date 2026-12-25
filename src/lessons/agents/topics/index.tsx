import type { ReactNode } from 'react'
import type { DrillTopic } from '../../../components/drill/DrillDown'
import { CONTEXT } from './context'
import { EVALS } from './evals'
import { HARNESS } from './harness'
import { LOOP } from './loop'
import { SAFETY } from './safety'
import { TEAMS } from './teams'
import { TOOLS } from './tools'

/** `content` is a function because topics refer to each other. */
export interface Topic {
  title: string
  content(): ReactNode
}

export const TOPICS: Record<string, Topic> = {
  ...LOOP,
  ...TOOLS,
  ...CONTEXT,
  ...HARNESS,
  ...TEAMS,
  ...EVALS,
  ...SAFETY,
}

/** What opens when a part of a diagram is selected. The keys are the parts' topics or ids. */
export function topicFor(key: string): DrillTopic | undefined {
  const topic = TOPICS[key]
  return topic && { title: topic.title, content: topic.content() }
}
