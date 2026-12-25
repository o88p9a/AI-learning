/** Reciprocal rank fusion: only positions count, so scores need no common scale. */
export function fuse(rankings: string[][], k = 60): { id: string; score: number }[] {
  const scores = new Map<string, number>()
  for (const ranking of rankings) {
    ranking.forEach((id, i) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (k + i + 1))
    })
  }
  return [...scores].map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score)
}

fuse([
  ['limits', 'refund'], // keyword search
  ['export', 'limits'], // vector search
]) // limits wins: 1/61 + 1/62
