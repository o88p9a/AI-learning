export interface Replica {
  id: string
  /** Sequences it is generating or has queued. */
  active: number
}

/** 32-bit FNV-1a: fast and stable across processes, which is all routing needs. */
function hash(text: string): number {
  let value = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 0x01000193)
  }
  return value >>> 0
}

/**
 * Sends a conversation back to the replica that already holds its KV cache,
 * unless that replica is much busier than the rest.
 *
 * Each replica gets a score for this conversation and the highest wins. When a
 * replica joins or leaves, only the conversations it wins or held will move, so
 * the other caches stay warm.
 */
export function pickReplica(
  conversationId: string,
  replicas: readonly Replica[],
  /** How far above the average load a replica may go before it is skipped. */
  slack = 1.25,
): Replica {
  if (replicas.length === 0) throw new Error('No healthy replicas')

  const total = replicas.reduce((sum, replica) => sum + replica.active, 0)
  const limit = Math.ceil(((total + 1) / replicas.length) * slack)

  let best: Replica | undefined
  let bestScore = -1
  for (const replica of replicas) {
    if (replica.active >= limit) continue
    const score = hash(`${replica.id}:${conversationId}`)
    if (score > bestScore) {
      best = replica
      bestScore = score
    }
  }
  // At least one replica is at or below the average, and the limit is above it.
  return best!
}
