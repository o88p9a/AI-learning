export interface Chunk {
  id: string
  hash: string
}

/** Compares what the document says now with what the index holds. */
export function planSync(current: Chunk[], indexed: Chunk[]) {
  const stored = new Map(indexed.map((chunk) => [chunk.id, chunk.hash]))
  const live = new Set(current.map((chunk) => chunk.id))
  return {
    embed: current.filter((chunk) => stored.get(chunk.id) !== chunk.hash),
    remove: indexed.filter((chunk) => !live.has(chunk.id)),
    keep: current.filter((chunk) => stored.get(chunk.id) === chunk.hash),
  }
}
