export interface Shape {
  layers: number
  /** Length of the vector that stands for each token. */
  width: number
  heads: number
  /** Key/value heads. Fewer than `heads` means they are shared. */
  kvHeads: number
  feedForward: number
  vocabulary: number
  /** Learned position vectors. Rotary position encoding needs none. */
  positions: number
  /** SwiGLU uses three feed-forward matrices, the older design two. */
  feedForwardMatrices: 2 | 3
  bias: boolean
  /** Whether the output layer reuses the embedding table. */
  tied: boolean
}

export function countParameters(s: Shape) {
  const kvWidth = (s.width / s.heads) * s.kvHeads
  const bias = (n: number) => (s.bias ? n : 0)
  const attention = 2 * s.width * s.width + 2 * s.width * kvWidth + bias(2 * s.width + 2 * kvWidth)
  const feedForward =
    s.feedForwardMatrices * s.width * s.feedForward + bias(s.feedForward + s.width)
  return {
    embeddings: s.vocabulary * s.width + s.positions * s.width,
    attention: s.layers * attention,
    feedForward: s.layers * feedForward,
    norms: (2 * s.layers + 1) * (s.width + bias(s.width)),
    output: s.tied ? 0 : s.vocabulary * s.width,
  }
}

const llama = { kvHeads: 8, vocabulary: 128_256, positions: 0, feedForwardMatrices: 3, bias: false, tied: false } as const

export const SHAPES: Record<string, Shape> = {
  'GPT-2 small': { layers: 12, width: 768, heads: 12, kvHeads: 12, feedForward: 3072, vocabulary: 50_257, positions: 1024, feedForwardMatrices: 2, bias: true, tied: true },
  'Llama 3.1 8B': { ...llama, layers: 32, width: 4096, heads: 32, feedForward: 14_336 },
  'Llama 3.1 70B': { ...llama, layers: 80, width: 8192, heads: 64, feedForward: 28_672 },
  'Llama 3.1 405B': { ...llama, layers: 126, width: 16_384, heads: 128, feedForward: 53_248 },
}
