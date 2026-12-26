export type Level = 'Easy' | 'Medium' | 'Hard'

export type TopicId = 'models' | 'serving' | 'retrieval' | 'agents' | 'quality' | 'design'

/** What the lists and the search show. The answers load on demand, because they carry a lot of text. */
export interface QuestionSummary {
  /** Used in the address and in saved progress, so keep it stable. */
  id: string
  topic: TopicId
  level: Level
  question: string
}

export interface FollowUp {
  ask: string
  answer: string
}

export interface Answer {
  /**
   * What a strong answer covers, to tick off after answering. The keys are saved with the score,
   * so do not rename them after release.
   */
  points: Readonly<Record<string, string>>
  /** The model answer in paragraphs, written the way someone would say it. */
  answer: readonly string[]
  followUps: readonly FollowUp[]
  mistakes: readonly string[]
  /** The lesson section that covers it, `agents/stop`, or an exercise, `design/support-chat`. */
  learn: string
}
