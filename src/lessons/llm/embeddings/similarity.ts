export type Vector = readonly number[]

/** 1 means the same direction, 0 unrelated, −1 opposite. Length does not matter. */
export function cosine(a: Vector, b: Vector): number {
  if (a.length !== b.length) throw new Error('Vectors from different models cannot be compared')
  let dot = 0
  let lengthA = 0
  let lengthB = 0
  a.forEach((x, i) => {
    const y = b[i]!
    dot += x * y
    lengthA += x * x
    lengthB += y * y
  })
  return dot / Math.sqrt(lengthA * lengthB)
}

/** The k closest items. Fine up to tens of thousands, after that use a vector index. */
export function nearest<T>(query: Vector, items: { item: T; vector: Vector }[], k: number) {
  return items
    .map(({ item, vector }) => ({ item, score: cosine(query, vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}
