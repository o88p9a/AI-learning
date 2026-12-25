export interface Message {
  text: string
  spam: boolean
}

export const words = (text: string): string[] => [
  ...new Set(text.toLowerCase().match(/[a-z]+/g) ?? []),
]

/**
 * Learns one number per word from labelled examples (naive Bayes with add-one smoothing).
 * Above zero points to spam, below zero to a normal message.
 */
export function learn(examples: readonly Message[]): Map<string, number> {
  const count = (word: string, spam: boolean) =>
    examples.filter((e) => e.spam === spam && words(e.text).includes(word)).length
  const spam = examples.filter((e) => e.spam).length
  const normal = examples.length - spam
  const vocabulary = new Set(examples.flatMap((e) => words(e.text)))
  return new Map(
    [...vocabulary].map((word) => [
      word,
      Math.log((count(word, true) + 1) / (spam + 2)) -
        Math.log((count(word, false) + 1) / (normal + 2)),
    ]),
  )
}

export const score = (text: string, weights: ReadonlyMap<string, number>): number =>
  words(text).reduce((sum, word) => sum + (weights.get(word) ?? 0), 0)
