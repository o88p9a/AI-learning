export interface Settings {
  /** Below 1 favours likely tokens, above 1 evens things out, 0 always takes the best. */
  temperature: number
  /** Keep only the k best tokens. */
  topK?: number
  /** Keep the smallest set of tokens that together reach this probability. */
  topP?: number
}

/** Turns raw scores (logits) into the probabilities a token is drawn from. */
export function distribution(logits: number[], { temperature, topK, topP }: Settings): number[] {
  const best = Math.max(...logits)
  if (temperature === 0) {
    const winner = logits.indexOf(best)
    return logits.map((_, i) => (i === winner ? 1 : 0))
  }
  const exps = logits.map((logit) => Math.exp((logit - best) / temperature))
  const total = exps.reduce((a, b) => a + b, 0)

  let covered = 0
  const kept = new Map<number, number>()
  const ranked = exps.map((e, i) => ({ i, p: e / total })).sort((a, b) => b.p - a.p)
  for (const { i, p } of ranked.slice(0, topK)) {
    kept.set(i, p)
    covered += p
    if (topP !== undefined && covered >= topP) break
  }
  // The kept tokens share the full 100% between them.
  return logits.map((_, i) => (kept.get(i) ?? 0) / covered)
}

export function draw(probabilities: number[], random: () => number = Math.random): number {
  let left = random()
  for (const [i, p] of probabilities.entries()) {
    left -= p
    if (left < 0) return i
  }
  // Rounding can leave a sliver, so fall back to the last possible token.
  return probabilities.findLastIndex((p) => p > 0)
}
