/** 1 means same direction, 0 means nothing in common. */
export function cosine(a: number[], b: number[]): number {
  let dot = 0
  let sizeA = 0
  let sizeB = 0
  a.forEach((x, i) => {
    const y = b[i] ?? 0
    dot += x * y
    sizeA += x * x
    sizeB += y * y
  })
  return sizeA && sizeB ? dot / Math.sqrt(sizeA * sizeB) : 0
}

/** Exact search: compare the question with every stored vector. */
export function nearest(question: number[], stored: number[][], k: number) {
  return stored
    .map((vector, id) => ({ id, score: cosine(question, vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}
