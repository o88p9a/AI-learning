/** The day every source on the page was last read. Update it together with the content. */
export const CHECKED = '2026-12-25'

export interface Release {
  name: string
  /** ISO date. */
  released: string
  /** Length of task, in minutes of human expert time, that the model finishes half the time. */
  minutes: number
  /** 95% confidence interval, in minutes. */
  low: number
  high: number
}

/**
 * METR Time Horizon 1.1, https://metr.org/assets/benchmark_results_1_1.yaml.
 * Only models that set a new record when they were released, from GPT-4 onwards.
 */
export const HORIZONS: readonly Release[] = [
  { name: 'GPT-4', released: '2023-03-14', minutes: 3.99, low: 1.93, high: 8 },
  { name: 'GPT-4 Turbo (Nov 2023)', released: '2023-11-06', minutes: 4.04, low: 1.87, high: 8.44 },
  { name: 'GPT-4o', released: '2024-05-13', minutes: 6.99, low: 4, high: 12.91 },
  { name: 'Claude 3.5 Sonnet', released: '2024-06-20', minutes: 11.4, low: 5.49, high: 22.38 },
  { name: 'o1-preview', released: '2024-09-12', minutes: 20.33, low: 11.72, high: 33.38 },
  { name: 'Claude 3.5 Sonnet (Oct 2024)', released: '2024-10-22', minutes: 20.52, low: 10.14, high: 40.82 },
  { name: 'o1', released: '2024-12-05', minutes: 38.83, low: 21.16, high: 64.95 },
  { name: 'Claude 3.7 Sonnet', released: '2025-02-24', minutes: 60.39, low: 33.01, high: 104.23 },
  { name: 'o3', released: '2025-04-16', minutes: 119.73, low: 74.62, high: 190.94 },
  { name: 'GPT-5', released: '2025-08-07', minutes: 203.01, low: 112.64, high: 405.55 },
  { name: 'Gemini 3 Pro', released: '2025-11-18', minutes: 224.33, low: 139.57, high: 379.23 },
  { name: 'Claude Opus 4.5', released: '2025-11-24', minutes: 292.99, low: 161.72, high: 623.7 },
  { name: 'GPT-5.2', released: '2025-12-11', minutes: 352.25, low: 198.07, high: 815.18 },
  { name: 'Claude Opus 4.6', released: '2026-02-05', minutes: 718.81, low: 316.69, high: 3633.79 },
  { name: 'Claude Mythos Preview', released: '2026-04-07', minutes: 1044.78, low: 508.88, high: 3304.26 },
]

/** METR calls measurements above this length unreliable with its 1.1 task suite. */
export const RELIABLE_MINUTES = 16 * 60

export type Delivery = 'inline' | 'file'

export interface SearchResult {
  model: string
  harness: string
  /** Accuracy in percent. */
  grep: Record<Delivery, number>
  vector: Record<Delivery, number>
}

/** Table 1 of https://arxiv.org/abs/2605.15184: 116 questions about long chat histories. */
export const SEARCH_RESULTS: readonly SearchResult[] = [
  { model: 'Claude Opus 4.6', harness: 'Chronos', grep: { inline: 93.1, file: 80.2 }, vector: { inline: 83.6, file: 81.9 } },
  { model: 'Claude Opus 4.6', harness: 'Claude Code', grep: { inline: 76.7, file: 68.1 }, vector: { inline: 75, file: 79.3 } },
  { model: 'Claude Haiku 4.5', harness: 'Chronos', grep: { inline: 83.6, file: 83.6 }, vector: { inline: 76.7, file: 81.9 } },
  { model: 'Claude Haiku 4.5', harness: 'Claude Code', grep: { inline: 55.2, file: 37.1 }, vector: { inline: 44, file: 32.8 } },
  { model: 'GPT-5.4', harness: 'Chronos', grep: { inline: 89.7, file: 87.1 }, vector: { inline: 81.9, file: 75 } },
  { model: 'GPT-5.4', harness: 'Codex CLI', grep: { inline: 93.1, file: 55.2 }, vector: { inline: 75.9, file: 67.2 } },
  { model: 'Gemini 3.1 Pro', harness: 'Chronos', grep: { inline: 91.4, file: 79.3 }, vector: { inline: 82.8, file: 76.7 } },
  { model: 'Gemini 3.1 Pro', harness: 'Gemini CLI', grep: { inline: 81.9, file: 81 }, vector: { inline: 75, file: 82.8 } },
  { model: 'Gemini 3.1 Flash-Lite', harness: 'Chronos', grep: { inline: 86.2, file: 85.3 }, vector: { inline: 62.9, file: 72.4 } },
  { model: 'Gemini 3.1 Flash-Lite', harness: 'Gemini CLI', grep: { inline: 87.1, file: 68.1 }, vector: { inline: 67.2, file: 74.1 } },
]

/** Months behind the best closed model. Epoch AI, May and December 2026. */
export const OPEN_LAGS: readonly { name: string; from: number; to: number }[] = [
  { name: 'Largest open models, overall', from: 4, to: 4 },
  { name: 'Laptop-sized, coding and STEM reasoning', from: 5, to: 7 },
  { name: 'Laptop-sized, overall', from: 11.2, to: 11.2 },
  { name: 'Laptop-sized, recalling facts', from: 28, to: 28 },
]

export type DutyKind = 'model' | 'telling' | 'marking' | 'high-risk'

export type System = 'chat' | 'generator' | 'high-risk' | 'model'

export const SYSTEMS: readonly { value: System; label: string }[] = [
  { value: 'chat', label: 'A chatbot' },
  { value: 'generator', label: 'A text or image generator' },
  { value: 'high-risk', label: 'A CV-screening tool' },
  { value: 'model', label: 'My own general-purpose model' },
]

/** EU AI Act dates after the Digital Omnibus, published in the Official Journal on 24 July 2026. */
export const EU_DATES: readonly {
  date: string
  duty: string
  kind: DutyKind
  systems: readonly System[]
}[] = [
  { date: '2025-08-02', duty: 'Providers of general-purpose models must document them.', kind: 'model', systems: ['model'] },
  { date: '2026-08-02', duty: 'People must be told when they are talking to an AI system.', kind: 'telling', systems: ['chat'] },
  { date: '2026-08-02', duty: 'New systems must mark generated content in a machine-readable way.', kind: 'marking', systems: ['generator', 'chat'] },
  { date: '2026-12-02', duty: 'Generators already on the market before 2 August 2026 must mark their content too.', kind: 'marking', systems: ['generator', 'chat'] },
  { date: '2027-08-02', duty: 'General-purpose models released before August 2025 must comply.', kind: 'model', systems: ['model'] },
  { date: '2027-12-02', duty: 'Stand-alone high-risk systems, such as hiring and credit scoring, must meet the full requirements.', kind: 'high-risk', systems: ['high-risk'] },
  { date: '2028-08-02', duty: 'High-risk AI inside regulated products, such as medical devices, must meet them.', kind: 'high-risk', systems: [] },
]
