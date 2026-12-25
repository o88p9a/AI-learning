export interface Source {
  name: string
  /** Ids of the test questions this source can answer. */
  answers: readonly string[]
}

/** Which source to connect next: always the one that answers the most open questions. */
export function connectionOrder(sources: readonly Source[]) {
  const open = new Set(sources.flatMap((source) => source.answers))
  const left = [...sources]
  const order: { name: string; adds: number }[] = []
  const gain = (source: Source) => source.answers.filter((id) => open.has(id)).length

  while (open.size > 0) {
    left.sort((a, b) => gain(b) - gain(a))
    const next = left.shift()
    if (!next) break
    order.push({ name: next.name, adds: gain(next) })
    next.answers.forEach((id) => open.delete(id))
  }
  return order
}
