type Matrix = number[][]

const multiply = (a: Matrix, b: Matrix): Matrix =>
  a.map((row) => b[0]!.map((_, col) => row.reduce((sum, n, i) => sum + n * b[i]![col]!, 0)))

const add = (a: Matrix, b: Matrix, scale = 1): Matrix =>
  a.map((row, i) => row.map((n, j) => n + scale * b[i]![j]!))

export interface Adapter {
  /** width × rank */
  down: Matrix
  /** rank × width. Starts at zero, so training begins from the original model. */
  up: Matrix
  scale: number
}

/** While training: the big matrix stays frozen, and only the adapter changes. */
export function forward(x: Matrix, frozen: Matrix, { down, up, scale }: Adapter): Matrix {
  return add(multiply(x, frozen), multiply(multiply(x, down), up), scale)
}

/** For serving: fold the adapter into the matrix. Same results, no extra work per token. */
export function mergeAdapter(frozen: Matrix, { down, up, scale }: Adapter): Matrix {
  return add(frozen, multiply(down, up), scale)
}

export const fullSize = (width: number): number => width * width
export const adapterSize = (width: number, rank: number): number => 2 * width * rank
