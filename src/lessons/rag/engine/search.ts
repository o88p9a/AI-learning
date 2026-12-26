import { KeywordIndex, tokenize } from '../examples/bm25'
import { fuse } from '../examples/rrf'
import { cosine } from '../examples/vectorSearch'
import { HANDBOOK } from './handbook'

export const CONCEPTS = ['money', 'undo', 'access', 'files', 'size', 'fault', 'time', 'plan', 'send'] as const

/** Which concepts each word touches, in the order above. A trained model learns this; here it is set by hand. */
const w = (weights: Partial<Record<(typeof CONCEPTS)[number], number>>) =>
  CONCEPTS.map((concept) => weights[concept] ?? 0)

const WORDS: Record<string, number[]> = Object.fromEntries(
  (
    [
      ['money cash price cost pay paid charge amount', w({ money: 1 })],
      ['refund refunded reimburse', w({ money: 1, undo: 1 })],
      ['billing invoice', w({ money: 0.8, send: 0.3 })],
      ['credit', w({ money: 0.7 })],
      ['back return undo', w({ undo: 1 })],
      ['cancel cancelling stop quit', w({ undo: 0.7, plan: 0.5 })],
      ['sign login log password account sso locked', w({ access: 1 })],
      ['identity security token', w({ access: 0.6 })],
      ['file document photo video data', w({ files: 1 })],
      ['upload', w({ files: 0.8, size: 0.2 })],
      ['export exporting zip download backup', w({ files: 0.8, send: 0.4 })],
      ['message', w({ files: 0.4, send: 0.5 })],
      ['gb big large larger limit size huge maximum', w({ size: 1 })],
      ['split', w({ size: 0.6, files: 0.3 })],
      ['error fail failing broken crash bug outage down problem', w({ fault: 1 })],
      // Rare identifiers mean nothing to an embedding, so both codes land in the same place.
      ['e4017 e4071', w({ fault: 1 })],
      ['expired', w({ time: 0.5, fault: 0.4 })],
      ['forgot', w({ access: 0.3, fault: 0.2 })],
      ['day hour minute month week long keep kept period seven after until', w({ time: 0.6 })],
      ['plan subscription', w({ plan: 0.8 })],
      ['annual monthly', w({ plan: 0.4, time: 0.3 })],
      ['team business upgrade', w({ plan: 0.6 })],
      ['purchase', w({ money: 0.6, plan: 0.2 })],
      ['email sent send post update', w({ send: 0.8 })],
      ['delete', w({ undo: 0.3, files: 0.3 })],
    ] as const
  ).flatMap(([words, weights]) => words.split(' ').map((word) => [word, weights])),
)

/** Adds up the concepts of every known word, then scales the result to length 1. */
export function embed(text: string): number[] {
  const sum = CONCEPTS.map(() => 0)
  for (const word of tokenize(text)) {
    WORDS[word]?.forEach((x, i) => (sum[i] = (sum[i] ?? 0) + x))
  }
  const size = Math.hypot(...sum)
  return size === 0 ? sum : sum.map((x) => x / size)
}

const texts = HANDBOOK.map((p) => `${p.title}. ${p.text}`)
export const keywordIndex = new KeywordIndex(texts)
export const passageVectors = texts.map(embed)

export interface Ranked {
  id: string
  score: number
}

const rank = (scores: number[]): Ranked[] =>
  scores
    .map((score, i) => ({ id: HANDBOOK[i]!.id, score }))
    .filter((hit) => hit.score > 1e-9)
    .sort((a, b) => b.score - a.score)

export const keywordSearch = (query: string) => rank(keywordIndex.scores(query))

export function vectorSearch(query: string): Ranked[] {
  const question = embed(query)
  return rank(passageVectors.map((vector) => cosine(question, vector)))
}

export const hybridSearch = (query: string, k = 60): Ranked[] =>
  fuse([keywordSearch(query), vectorSearch(query)].map((hits) => hits.map((hit) => hit.id)), k)
