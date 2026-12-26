import { fuse } from './rrf'

export interface Hit {
  id: string
  text: string
}

/** Every outside system is passed in, so each stage can be tested and measured alone. */
export interface Services {
  keywordSearch(query: string, groups: string[], limit: number): Promise<Hit[]>
  vectorSearch(query: string, groups: string[], limit: number): Promise<Hit[]>
  rerank(query: string, hits: Hit[]): Promise<{ hit: Hit; score: number }[]> // best first
  generate(question: string, hits: Hit[]): Promise<string>
  log(event: Record<string, unknown>): void
}

export async function answer(question: string, groups: string[], services: Services) {
  // The user's groups go into both searches. Never filter afterwards.
  // If one search fails, the other still gives a usable result.
  const searches = await Promise.allSettled([
    services.keywordSearch(question, groups, 100),
    services.vectorSearch(question, groups, 100),
  ])
  const lists = searches.flatMap((s) => (s.status === 'fulfilled' ? [s.value] : []))
  if (lists.length === 0) throw new Error('Search is unavailable')

  const byId = new Map(lists.flat().map((hit) => [hit.id, hit]))
  const candidates = fuse(lists.map((list) => list.map((hit) => hit.id)))
    .slice(0, 100)
    .map(({ id }) => byId.get(id)!)

  const ranked = await services.rerank(question, candidates)
  const used = ranked.filter(({ score }) => score >= 0.3).slice(0, 10) // tune on your own questions

  services.log({ question, degraded: lists.length < 2, used: used.map(({ hit, score }) => [hit.id, score]) })
  if (used.length === 0) return 'I could not find this in the documentation.'
  return services.generate(question, used.map(({ hit }) => hit))
}
