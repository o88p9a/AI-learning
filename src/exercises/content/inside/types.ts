/** What is inside one part of a design: a short explanation and a flow that can open further. */
export interface Inside {
  text: string
  title: string
  steps: readonly InsideStep[]
  /** An arrow back from a later step to an earlier one, counted from 0. */
  loop?: { from: number; to: number; label: string }
}

export type InsideStep = readonly [label: string, detail: string, inside?: Inside]
