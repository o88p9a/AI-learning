/** `ranking` holds ids, best first. `relevant` holds the ids a person marked as right. */
export const recallAt = (k: number, ranking: string[], relevant: Set<string>) =>
  ranking.slice(0, k).filter((id) => relevant.has(id)).length / relevant.size

export const precisionAt = (k: number, ranking: string[], relevant: Set<string>) =>
  ranking.slice(0, k).filter((id) => relevant.has(id)).length / k

/** 1 for a hit in first place, 1/2 for second. Average it over questions to get MRR. */
export function reciprocalRank(ranking: string[], relevant: Set<string>): number {
  const first = ranking.findIndex((id) => relevant.has(id))
  return first === -1 ? 0 : 1 / (first + 1)
}

/** Hits lower down count less. Divided by the best possible order, so 1 is perfect. */
export function ndcgAt(k: number, ranking: string[], relevant: Set<string>): number {
  const gain = (position: number) => 1 / Math.log2(position + 2)
  const actual = ranking
    .slice(0, k)
    .reduce((sum, id, i) => sum + (relevant.has(id) ? gain(i) : 0), 0)
  const ideal = Array.from({ length: Math.min(k, relevant.size) }, (_, i) => gain(i))
  return actual / ideal.reduce((a, b) => a + b, 0)
}
