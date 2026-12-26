export type Point = number[]

export const distance = (a: Point, b: Point) =>
  Math.sqrt(a.reduce((sum, x, i) => sum + (x - (b[i] ?? 0)) ** 2, 0))

/**
 * One layer of HNSW search. Keeps the `ef` best points seen so far and always
 * expands the closest unexplored one. Stops when that one is further away than
 * everything already kept.
 */
export function searchLayer(
  query: Point,
  start: number,
  ef: number,
  points: Point[],
  links: Map<number, number[]>,
) {
  const far = (id: number) => distance(query, points[id]!)
  const seen = new Map([[start, far(start)]]) // every distance computed
  let best = [start]
  const queue = [start]
  const path: number[] = []

  while (queue.length > 0) {
    queue.sort((a, b) => seen.get(a)! - seen.get(b)!)
    const current = queue.shift()!
    if (best.length >= ef && seen.get(current)! > seen.get(best.at(-1)!)!) break
    path.push(current)
    for (const next of links.get(current) ?? []) {
      if (seen.has(next)) continue
      seen.set(next, far(next))
      if (best.length < ef || seen.get(next)! < seen.get(best.at(-1)!)!) {
        queue.push(next)
        best = [...best, next].sort((a, b) => seen.get(a)! - seen.get(b)!).slice(0, ef)
      }
    }
  }
  return { best, path, seen }
}

/** Upper layers find the right neighbourhood with ef = 1. The bottom layer searches it. */
export function searchHnsw(
  query: Point,
  entry: number,
  layers: Map<number, number[]>[], // top layer first
  points: Point[],
  ef: number,
) {
  let start = entry
  return layers.map((links, i) => {
    const step = searchLayer(query, start, i === layers.length - 1 ? ef : 1, points, links)
    start = step.best[0] ?? start
    return step
  })
}
