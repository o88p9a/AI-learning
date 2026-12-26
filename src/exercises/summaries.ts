import type { Exercise } from './types'

export type ExerciseSummary = Pick<Exercise, 'id' | 'level' | 'title' | 'summary'>

/**
 * What the home page and the search show of each exercise, from easy to hard. The exercises
 * themselves load on demand, because they carry a lot of text.
 */
export const SUMMARIES = {
  'support-chat': {
    id: 'support-chat',
    level: 'Easy',
    title: 'Support chat assistant',
    summary:
      'Answer product questions in a chat box, fast and within a fixed budget.',
  },
  'invoice-pipeline': {
    id: 'invoice-pipeline',
    level: 'Easy',
    title: 'Invoice reading pipeline',
    summary:
      'Turn 400,000 invoices a month into accounting entries, without paying anyone twice.',
  },
  'company-search': {
    id: 'company-search',
    level: 'Medium',
    title: 'Company search with permissions',
    summary:
      'Answer questions from two million internal documents, showing each person only what they may read.',
  },
  'refund-agent': {
    id: 'refund-agent',
    level: 'Medium',
    title: 'Refund agent that moves money',
    summary:
      'Let an agent look up orders and pay refunds, while assuming that some customers will try to trick it.',
  },
  'model-serving': {
    id: 'model-serving',
    level: 'Hard',
    title: 'Serve a model on your own GPUs',
    summary:
      'Run a 70-billion-parameter model for 60 requests a second, and survive losing a machine.',
  },
  'coding-agents': {
    id: 'coding-agents',
    level: 'Hard',
    title: 'Coding agent platform',
    summary:
      'Give an agent an issue and get back a tested pull request, for many customers at once.',
  },
} as const satisfies Record<string, ExerciseSummary>

export const EXERCISE_LIST: readonly ExerciseSummary[] = Object.values(SUMMARIES)
