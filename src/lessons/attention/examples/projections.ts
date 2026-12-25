export type Matrix = number[][]

/** Every row of a against every column of b. */
export function matmul(a: Matrix, b: Matrix): Matrix {
  return a.map((row) =>
    b[0]!.map((_, col) =>
      row.reduce((sum, x, i) => sum + x * b[i]![col]!, 0),
    ),
  )
}

// x has one row per token. The three matrices are learned.
export function project(x: Matrix, wq: Matrix, wk: Matrix, wv: Matrix) {
  return { q: matmul(x, wq), k: matmul(x, wk), v: matmul(x, wv) }
}
