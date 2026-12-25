/**
 * Scaled dot-product attention, written out longhand so every intermediate
 * value can be drawn. Shapes: tokens n, embedding width dModel, head width dK.
 */
export type Vector = readonly number[]
export type Matrix = readonly Vector[]

export interface HeadWeights {
  /** Each is dModel rows by dK columns. */
  query: Matrix
  key: Matrix
  value: Matrix
}

export interface AttentionResult {
  queries: Matrix
  keys: Matrix
  values: Matrix
  /** Raw q·k for every (query row, key column) pair. Never masked. */
  dots: Matrix
  /** Dots after scaling, with -Infinity where the mask applies. */
  scores: Matrix
  /** Softmax of each score row. */
  weights: Matrix
  outputs: Matrix
}

export interface AttentionOptions {
  causal?: boolean
  scaled?: boolean
}

export function dot(a: Vector, b: Vector): number {
  if (a.length !== b.length) {
    throw new Error(`dot: length mismatch, ${a.length} and ${b.length}`)
  }
  return a.reduce((sum, value, i) => sum + value * (b[i] ?? 0), 0)
}

/** Row vector times matrix. */
export function project(x: Vector, matrix: Matrix): number[] {
  const width = matrix[0]?.length ?? 0
  return Array.from({ length: width }, (_, col) => dot(x, matrix.map((row) => row[col] ?? 0)))
}

export function softmax(scores: Vector): number[] {
  // Subtracting the maximum changes nothing mathematically and avoids overflow.
  const max = Math.max(...scores)
  if (max === -Infinity) throw new Error('softmax: every position is masked')
  const exps = scores.map((score) => Math.exp(score - max))
  const total = exps.reduce((sum, value) => sum + value, 0)
  return exps.map((value) => value / total)
}

export function attend(
  embeddings: Matrix,
  head: HeadWeights,
  { causal = true, scaled = true }: AttentionOptions = {},
): AttentionResult {
  const queries = embeddings.map((x) => project(x, head.query))
  const keys = embeddings.map((x) => project(x, head.key))
  const values = embeddings.map((x) => project(x, head.value))
  const scale = scaled ? Math.sqrt(keys[0]?.length ?? 1) : 1

  const dots = queries.map((q) => keys.map((k) => dot(q, k)))
  const scores = dots.map((row, i) =>
    row.map((value, j) => (causal && j > i ? -Infinity : value / scale)),
  )
  const weights = scores.map(softmax)
  const outputs = weights.map((row) => project(row, values))

  return { queries, keys, values, dots, scores, weights, outputs }
}

/** Small seeded generator (mulberry32) so simulated figures are repeatable. */
export function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(random: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
}

/** Dot products of one random query with `count` random keys, unit-variance entries. */
export function randomDots(width: number, count: number, seed: number): number[] {
  const random = seededRandom(seed)
  const vector = () => Array.from({ length: width }, () => gaussian(random))
  const query = vector()
  return Array.from({ length: count }, () => dot(query, vector()))
}

export interface CacheShape {
  layers: number
  kvHeads: number
  headWidth: number
  bytesPerNumber: number
}

/** Bytes of KV cache for one sequence: a key and a value, per head, per layer, per token. */
export function kvCacheBytes(shape: CacheShape, tokens: number): number {
  return 2 * shape.layers * shape.kvHeads * shape.headWidth * shape.bytesPerNumber * tokens
}
