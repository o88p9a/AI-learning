type Vector = number[]
type Matrix = Vector[]

/** Moves information between tokens. One row per token in, one row per token out. */
type Attention = (x: Matrix) => Matrix

const add = (a: Matrix, b: Matrix): Matrix => a.map((row, i) => row.map((n, j) => n + b[i]![j]!))

/** Row vector times matrix. */
const times = (x: Vector, m: Matrix): Vector =>
  m[0]!.map((_, col) => x.reduce((sum, n, row) => sum + n * m[row]![col]!, 0))

/** Rescales a vector so that values do not grow from layer to layer (RMSNorm). */
const norm = (x: Vector): Vector => {
  const size = Math.sqrt(x.reduce((sum, n) => sum + n * n, 0) / x.length + 1e-6)
  return x.map((n) => n / size)
}

/** Widen, switch off negative values, narrow again. Each token on its own. */
export const feedForward =
  (up: Matrix, down: Matrix) =>
  (x: Vector): Vector =>
    times(times(x, up).map((n) => Math.max(0, n)), down)

/** One layer. Both parts add to x instead of replacing it. */
export function block(x: Matrix, attention: Attention, ffn: (x: Vector) => Vector): Matrix {
  x = add(x, attention(x.map(norm)))
  x = add(x, x.map((token) => ffn(norm(token))))
  return x
}
