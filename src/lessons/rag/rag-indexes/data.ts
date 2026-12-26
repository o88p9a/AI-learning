import { searchHnsw, type Point } from '../examples/hnsw'
import { buildIvf, searchIvf } from '../examples/ivf'
import { buildHnsw, exactNearest, makeCloud } from '../engine/cloud'

export const POINTS = makeCloud(180)
export const GRAPH = buildHnsw(POINTS)
export const GROUPS = buildIvf(POINTS, 12)
export const WANTED = 5
const TESTS = makeCloud(60, 99)

export const walk = (query: Point, ef: number) =>
  searchHnsw(query, GRAPH.entry, GRAPH.layers, POINTS, ef)

export const compared = (steps: ReturnType<typeof walk>) =>
  new Set(steps.flatMap((step) => [...step.seen.keys()])).size

export const truth = (query: Point) => exactNearest(query, POINTS, WANTED)

export const hits = (query: Point, found: readonly number[]) => {
  const right = truth(query)
  return found.filter((id) => right.includes(id)).length
}

/** Average over many questions, because a single one says little. */
function average(search: (query: Point) => { found: number[]; work: number }) {
  const results = TESTS.map((query) => ({ query, ...search(query) }))
  return {
    recall: results.reduce((sum, r) => sum + hits(r.query, r.found), 0) / (TESTS.length * WANTED),
    work: results.reduce((sum, r) => sum + r.work, 0) / TESTS.length,
  }
}

export const hnswAverage = (ef: number) =>
  average((query) => {
    const steps = walk(query, ef)
    return { found: steps.at(-1)!.best.slice(0, WANTED), work: compared(steps) }
  })

export const ivfAverage = (probes: number) =>
  average((query) => {
    const { best, scanned } = searchIvf(query, POINTS, GROUPS, probes, WANTED)
    return { found: best, work: scanned.length + GROUPS.centres.length }
  })
