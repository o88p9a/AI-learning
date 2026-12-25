import { distance, type Point } from './hnsw'

const closest = (point: Point, centres: Point[]) =>
  centres
    .map((centre, id) => ({ id, d: distance(point, centre) }))
    .sort((a, b) => a.d - b.d)
    .map((entry) => entry.id)

/** k-means: assign every point to its nearest centre, move the centres, repeat. */
export function buildIvf(points: Point[], clusters: number, rounds = 12) {
  const spread = Math.floor(points.length / clusters)
  let centres = Array.from({ length: clusters }, (_, i) => points[i * spread]!)
  let lists: number[][] = []
  for (let round = 0; round < rounds; round++) {
    lists = centres.map(() => [])
    points.forEach((point, id) => lists[closest(point, centres)[0]!]!.push(id))
    centres = lists.map((list, c) =>
      list.length === 0
        ? centres[c]!
        : centres[c]!.map((_, d) => list.reduce((sum, id) => sum + points[id]![d]!, 0) / list.length),
    )
  }
  return { centres, lists }
}

/** Compares the query only with points in the `probes` nearest clusters. */
export function searchIvf(
  query: Point,
  points: Point[],
  { centres, lists }: ReturnType<typeof buildIvf>,
  probes: number,
  k: number,
) {
  const probed = closest(query, centres).slice(0, probes)
  const scanned = probed.flatMap((cluster) => lists[cluster]!)
  const best = [...scanned]
    .sort((a, b) => distance(query, points[a]!) - distance(query, points[b]!))
    .slice(0, k)
  return { probed, scanned, best }
}
