export function softmax(scores: number[], temperature = 1): number[] {
  const scaled = scores.map((s) => s / temperature)
  // Subtracting the maximum avoids overflow and changes nothing else.
  const max = Math.max(...scaled)
  const exps = scaled.map((s) => Math.exp(s - max))
  const total = exps.reduce((a, b) => a + b, 0)
  return exps.map((e) => e / total)
}

softmax([2, 1, 0]) // [0.67, 0.24, 0.09]
