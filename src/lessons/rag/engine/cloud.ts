import { distance, searchLayer, type Point } from '../examples/hnsw'

/** Small seeded generator, so the figures and their numbers are the same on every visit. */
export function random(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Clustered points in the unit square: a flat stand-in for vectors with 1,000 dimensions. */
export function makeCloud(count: number, seed = 7): Point[] {
  const next = random(seed)
  const centres = Array.from({ length: 9 }, (_, i) => [
    0.18 + 0.32 * (i % 3) + (next() - 0.5) * 0.14,
    0.18 + 0.32 * Math.floor(i / 3) + (next() - 0.5) * 0.14,
  ])
  const inside = (x: number) => Math.min(0.97, Math.max(0.03, x))
  return Array.from({ length: count }, (_, i) => {
    const centre = centres[i % centres.length]!
    const angle = next() * Math.PI * 2
    const reach = Math.sqrt(-2 * Math.log(1 - next())) * 0.075
    return [inside(centre[0]! + Math.cos(angle) * reach), inside(centre[1]! + Math.sin(angle) * reach)]
  })
}

export interface Hnsw {
  entry: number
  /** Top layer first. The last one holds every point. */
  layers: Map<number, number[]>[]
}

/** Inserts points one by one, linking each to its nearest neighbours on every layer it reaches. */
export function buildHnsw(points: Point[], m = 4, seed = 3): Hnsw {
  const next = random(seed)
  const layers = [new Map<number, number[]>()] // bottom layer first while building
  let entry = 0

  points.forEach((point, id) => {
    const level = Math.min(2, Math.floor(-Math.log(1 - next()) / Math.log(m)))
    const previousTop = id === 0 ? -1 : layers.length - 1
    let start = entry
    for (let l = previousTop; l > level; l--) {
      start = searchLayer(point, start, 1, points, layers[l]!).best[0]!
    }
    while (layers.length <= level) layers.push(new Map())
    for (let l = level; l >= 0; l--) {
      const links = layers[l]!
      links.set(id, [])
      if (l > previousTop) continue
      const limit = l === 0 ? 2 * m : m
      const { best } = searchLayer(point, start, 24, points, links)
      const chosen = spread(point, best, points, m)
      links.set(id, chosen)
      for (const other of chosen) {
        const linked = [...links.get(other)!, id]
        links.set(other, linked.length <= limit ? linked : spread(points[other]!, linked, points, limit))
      }
      start = best[0]!
    }
    if (level > previousTop) entry = id
  })
  return { entry, layers: layers.reverse() }
}

/**
 * The paper's neighbour rule: skip a candidate that is closer to a neighbour
 * already chosen than to the point itself. This keeps links between clusters.
 */
function spread(point: Point, candidates: number[], points: Point[], limit: number): number[] {
  const chosen: number[] = []
  const sorted = candidates.toSorted(
    (a, b) => distance(point, points[a]!) - distance(point, points[b]!),
  )
  for (const id of sorted) {
    if (chosen.length === limit) break
    const own = distance(point, points[id]!)
    if (chosen.every((c) => distance(points[c]!, points[id]!) > own)) chosen.push(id)
  }
  return chosen
}

export const exactNearest = (query: Point, points: Point[], k: number): number[] =>
  points
    .map((point, id) => ({ id, d: distance(query, point) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k)
    .map((entry) => entry.id)
