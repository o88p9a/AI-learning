import { matmul, project, type Matrix } from './projections'
import { softmax } from './softmax'

export class CachedHead {
  private keys: Matrix = []
  private values: Matrix = []

  constructor(
    private wq: Matrix,
    private wk: Matrix,
    private wv: Matrix,
  ) {}

  /** Processes one new token against everything stored so far. */
  step(x: number[]): number[] {
    const { q, k, v } = project([x], this.wq, this.wk, this.wv)
    this.keys.push(k[0]!)
    this.values.push(v[0]!)

    const scale = Math.sqrt(k[0]!.length)
    const scores = this.keys.map(
      (key) => key.reduce((sum, n, i) => sum + n * q[0]![i]!, 0) / scale,
    )
    // No mask needed: later tokens do not exist yet.
    return matmul([softmax(scores)], this.values)[0]!
  }
}
