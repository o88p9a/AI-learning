export type Word = string[]
export type Pair = [left: string, right: string]

/** Counts every pair of neighbouring pieces, most frequent first. */
export function countPairs(words: Word[]): { pair: Pair; count: number }[] {
  const counts = new Map<string, { pair: Pair; count: number }>()
  for (const word of words) {
    for (let i = 0; i + 1 < word.length; i++) {
      const pair: Pair = [word[i]!, word[i + 1]!]
      const key = JSON.stringify(pair)
      const entry = counts.get(key) ?? { pair, count: 0 }
      entry.count++
      counts.set(key, entry)
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count)
}

export function merge(word: Word, [left, right]: Pair): Word {
  const out: Word = []
  for (let i = 0; i < word.length; i++) {
    if (word[i] === left && word[i + 1] === right) {
      out.push(left + right)
      i++
    } else out.push(word[i]!)
  }
  return out
}

/** Learns merge rules: join the most frequent pair, count again, repeat. */
export function train(text: string, steps: number): Pair[] {
  let words = (text.match(/ ?\S+/g) ?? []).map((word) => [...word])
  const rules: Pair[] = []
  while (rules.length < steps) {
    const best = countPairs(words)[0]
    if (!best || best.count < 2) break
    rules.push(best.pair)
    words = words.map((word) => merge(word, best.pair))
  }
  return rules
}

/** Splits new text by applying the rules in the order they were learned. */
export function encode(text: string, rules: Pair[]): string[] {
  const words = (text.match(/ ?\S+/g) ?? []).map((word) => [...word])
  return words.flatMap((word) => rules.reduce(merge, word))
}
