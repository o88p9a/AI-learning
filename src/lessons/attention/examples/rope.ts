/** Turns each pair of numbers by an angle set by the position. */
export function rotate(vector: number[], position: number): number[] {
  const out = [...vector]
  for (let i = 0; i < vector.length; i += 2) {
    // Early pairs turn quickly, later pairs slowly.
    const angle = position / 10000 ** (i / vector.length)
    const [x, y] = [vector[i]!, vector[i + 1]!]
    out[i] = x * Math.cos(angle) - y * Math.sin(angle)
    out[i + 1] = x * Math.sin(angle) + y * Math.cos(angle)
  }
  return out
}

// Applied to queries and keys before scoring, never to values.
