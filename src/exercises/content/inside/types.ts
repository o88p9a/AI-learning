import type { RealCase } from '../../../components/diagrams/realCase'

/** What is inside one part of a design: a short explanation and a flow that can open further. */
export interface Inside {
  text: string
  title: string
  /** The same flow told with one real case, one step for each of `steps`. */
  example: RealCase
  steps: readonly InsideStep[]
  /** An arrow back from a later step to an earlier one, counted from 0. */
  loop?: { from: number; to: number; label: string }
}

export type InsideStep = readonly [label: string, detail: string, inside?: Inside]
