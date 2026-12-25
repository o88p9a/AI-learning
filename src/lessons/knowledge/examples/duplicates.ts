/** Every run of three words. Texts that share many of them are near copies. */
export function shingles(text: string, size = 3): Set<string> {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const runs = new Set<string>()
  for (let i = 0; i + size <= words.length; i++) runs.add(words.slice(i, i + size).join(' '))
  return runs
}

/** Shared runs divided by all runs: 0 is unrelated, 1 is identical. */
export function similarity(a: string, b: string): number {
  const left = shingles(a)
  const right = shingles(b)
  const shared = [...left].filter((run) => right.has(run)).length
  const all = left.size + right.size - shared
  return all === 0 ? 0 : shared / all
}

/** Pairs that a person or a rule should look at. */
export function nearCopies(texts: Map<string, string>, threshold = 0.5) {
  const entries = [...texts]
  return entries.flatMap(([a, textA], i) =>
    entries
      .slice(i + 1)
      .map(([b, textB]) => ({ a, b, score: similarity(textA, textB) }))
      .filter((pair) => pair.score >= threshold),
  )
}
