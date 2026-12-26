export type Area = 'Language model' | 'Retrieval' | 'Agent harness' | 'Around the system'

export interface TrendSummary {
  id: string
  area: Area
  title: string
}

/** What the home page and the search show of each trend. The trends themselves load on demand. */
export const TREND_SUMMARIES = {
  'long-runs': {
    id: 'long-runs',
    area: 'Agent harness',
    title: 'Agents work for hours, not minutes',
  },
  protocols: {
    id: 'protocols',
    area: 'Agent harness',
    title: 'Agent protocols become ordinary web infrastructure',
  },
  injection: {
    id: 'injection',
    area: 'Agent harness',
    title: 'Security moves from the prompt to the architecture',
  },
  search: {
    id: 'search',
    area: 'Retrieval',
    title: 'Retrieval becomes a tool the agent uses',
  },
  price: {
    id: 'price',
    area: 'Language model',
    title: 'The same quality gets cheaper, and we use more of it',
  },
  sparse: {
    id: 'sparse',
    area: 'Language model',
    title: 'Models stop attending to everything',
  },
  open: {
    id: 'open',
    area: 'Language model',
    title: 'Open models follow a few months behind',
  },
  verification: {
    id: 'verification',
    area: 'Around the system',
    title: 'Checking the work becomes the bottleneck',
  },
  limits: {
    id: 'limits',
    area: 'Around the system',
    title: 'Power, money and law set the pace',
  },
} as const satisfies Record<string, TrendSummary>

export const TREND_LIST: readonly TrendSummary[] = Object.values(TREND_SUMMARIES)
