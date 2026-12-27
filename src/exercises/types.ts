import type { Inside } from './content/inside/types'

/** What the learner has built: which parts are on the board and how they are set. */
export interface Design {
  parts: string[]
  /** Keyed `part.setting`. */
  settings: Record<string, string>
  dials: Record<string, number>
}

export interface Setting {
  id: string
  label: string
  /** The first option is the one an exercise starts with. */
  options: readonly { id: string; label: string }[]
}

export interface Dial {
  id: string
  /** The part it belongs to. It shows only while that part is on the board. */
  part: string
  label: string
  min: number
  max: number
  step: number
  start: number
  unit?: string
}

export interface Part {
  id: string
  name: string
  /** Column and row on the board. */
  at: readonly [column: number, row: number]
  /** Always on the board. */
  fixed?: boolean
  tldr: string
  example: string
  tradeoff: string
  settings?: readonly Setting[]
}

/** A real request on its way over the board. It skips the parts that the learner has left out. */
export interface Walk {
  who: string
  story: string
  stops: readonly (readonly [part: string, title: string, text: string])[]
}

export interface Wire {
  from: string
  to: string
  /** Hidden while any of these parts is on the board, because the traffic goes through them. */
  unless?: readonly string[]
  /** Happens outside the request the user waits for. */
  background?: boolean
}

export interface Metric {
  id: string
  label: string
  shown: string
  target: string
  ok: boolean
  /** The arithmetic behind the number, with the current values filled in. */
  how: string
}

export interface Span {
  part: string
  label: string
  ms: number
}

export interface Trace {
  title: string
  spans: Span[]
  /** Everything after this many spans happens once the user is already reading. */
  readableAfter?: number
}

export interface Evaluation {
  metrics: Metric[]
  trace: Trace
}

export interface IncidentResult {
  ok: boolean
  text: string
  /** The part where it was stopped, or where it got through. */
  at: string
}

export interface Incident {
  id: string
  title: string
  story: string
  hint: string
  run(design: DesignView): IncidentResult
}

/** Typed read access to a design, used by the simulators. */
export interface DesignView {
  has(part: string): boolean
  is(setting: string, option: string): boolean
  dial(id: string): number
}

export interface SizingQuestion {
  id: string
  prompt: string
  unit: string
  answer: number
  /** Accepted distance from the answer, as a fraction of it. */
  tolerance: number
  working: string
}

export interface ReviewQuestion {
  id: string
  prompt: string
  options: readonly { text: string; why: string }[]
  answer: number
  /** The step of the exercise to go back to. */
  step: StepId
}

export type StepId = 'brief' | 'size' | 'build' | 'break' | 'review' | 'compare'

export interface Video {
  id: string
  title: string
  by: string
  length?: string
  why: string
}

export interface Exercise {
  id: string
  level: 'Easy' | 'Medium' | 'Hard'
  title: string
  summary: string
  tldr: string
  example: string
  facts: readonly { label: string; value: string }[]
  sizing: readonly SizingQuestion[]
  parts: readonly Part[]
  /** What opens when a part is clicked, by part id. */
  inside: Readonly<Record<string, Inside>>
  walk: Walk
  wires: readonly Wire[]
  dials: readonly Dial[]
  evaluate(design: DesignView): Evaluation
  incidents: readonly Incident[]
  review: readonly ReviewQuestion[]
  reference: Design
  reasons: readonly { title: string; text: string }[]
  atTenTimes: readonly string[]
  code: { file: string; intro: string; source: string }
  sources: readonly { title: string; url: string }[]
  video?: Video
}
