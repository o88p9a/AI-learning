import { matmul, type Matrix } from './projections'
import { softmax } from './softmax'

export function attention(q: Matrix, k: Matrix, v: Matrix): Matrix {
  const scale = Math.sqrt(k[0]!.length)
  const weights = q.map((query, i) => {
    const scores = k.map((key, j) => {
      if (j > i) return -Infinity // causal mask
      const dot = query.reduce((sum, x, n) => sum + x * key[n]!, 0)
      return dot / scale
    })
    return softmax(scores)
  })
  return matmul(weights, v)
}
