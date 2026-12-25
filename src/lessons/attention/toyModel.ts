import type { HeadWeights, Vector } from '../../lib/attention'

/**
 * A model small enough to read. The numbers are set by hand so that each
 * dimension has a name; the arithmetic on them is ordinary attention.
 */
export type Ending = 'overloaded' | 'malformed'
export type HeadId = 'describes' | 'happened'

export const FEATURES = ['thing', 'machine', 'message', 'event', 'glue', 'describes'] as const
export const HEAD_DIMS = ['thing', 'machine', 'message', 'event'] as const

const VOCAB: Record<string, Vector> = {
  the: [0, 0, 0, 0, 1, 0],
  server: [1, 1, 0, 0, 0, 0],
  rejected: [0, 0, 0, 1, 0, 0],
  request: [1, 0, 1, 0, 0, 0],
  because: [0, 0, 0, 0, 1, 0],
  it: [0.5, 0, 0, 0, 0.5, 0],
  was: [0, 0, 0, 0, 1, 0],
  overloaded: [0, 1, 0, 0, 0, 1],
  malformed: [0, 0, 1, 0, 0, 1],
}

const PREFIX = ['The', 'server', 'rejected', 'the', 'request', 'because', 'it', 'was']

export function sentence(ending: Ending): string[] {
  return [...PREFIX, ending]
}

export function embed(token: string): Vector {
  const vector = VOCAB[token.toLowerCase()]
  if (!vector) throw new Error(`No embedding for "${token}"`)
  return vector
}

const key = [
  [2, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 2, 0],
  [0, 0, 0, 2],
  [0, 0, 0, 0],
  [-2, 0, 0, 0],
]

const value = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
]

export const HEADS: Record<HeadId, { name: string; summary: string; weights: HeadWeights }> = {
  describes: {
    name: 'What is this about?',
    summary: 'Descriptions look for the thing they describe.',
    weights: {
      query: [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [2, 0, 0, 0],
      ],
      key,
      value,
    },
  },
  happened: {
    name: 'What happened?',
    summary: 'Things and descriptions look for the event.',
    weights: {
      query: [
        [0, 0, 0, 4],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 4],
      ],
      key,
      value,
    },
  },
}
