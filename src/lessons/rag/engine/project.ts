/** Flattens vectors to two dimensions along the directions in which they differ most (PCA). */
export function flatten(vectors: number[][]): (vector: number[]) => [number, number] {
  const width = vectors[0]?.length ?? 0
  const mean = Array.from({ length: width }, (_, d) =>
    vectors.reduce((sum, v) => sum + (v[d] ?? 0), 0) / vectors.length,
  )
  const centred = vectors.map((v) => v.map((x, d) => x - mean[d]!))
  const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i]!, 0)
  const axes: number[][] = []
  for (let a = 0; a < 2; a++) {
    let axis: number[] = mean.map((_, d) => (d === a ? 1 : 0.3))
    for (let round = 0; round < 60; round++) {
      const next = mean.map(() => 0)
      for (const v of centred) {
        const along = dot(v, axis)
        v.forEach((x, d) => (next[d]! += x * along))
      }
      for (const done of axes) {
        const along = dot(next, done)
        done.forEach((x, d) => (next[d]! -= x * along))
      }
      const size = Math.hypot(...next) || 1
      axis = next.map((x) => x / size)
    }
    axes.push(axis)
  }
  return (vector) => {
    const v = vector.map((x, d) => x - mean[d]!)
    return [dot(v, axes[0]!), dot(v, axes[1]!)]
  }
}
