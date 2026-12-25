import { attention } from './attention'
import { matmul, project, type Matrix } from './projections'

interface Head {
  wq: Matrix
  wk: Matrix
  wv: Matrix
}

export function multiHead(x: Matrix, heads: Head[], wo: Matrix): Matrix {
  const outputs = heads.map(({ wq, wk, wv }) => {
    const { q, k, v } = project(x, wq, wk, wv)
    return attention(q, k, v)
  })
  // Join the heads side by side, then mix them back to model width.
  const joined = x.map((_, row) => outputs.flatMap((out) => out[row]!))
  return matmul(joined, wo)
}
