export interface Passage {
  id: string
  title: string
  body: string
}

export interface Database {
  query(sql: string, values: unknown[]): Promise<{ rows: Passage[] }>
}

// Both searches filter on the reader's groups inside the query. Filtering afterwards
// would throw away most of the top results and leave too few to answer from.
// With pgvector 0.8+, set hnsw.iterative_scan = 'strict_order' on the connection, or a
// selective filter can make the approximate index return fewer rows than the limit.
const BY_MEANING = `
  SELECT id, title, body FROM passages
  WHERE allowed_groups && $1::text[]
  ORDER BY embedding <=> $2::vector
  LIMIT $3`

const BY_WORDS = `
  SELECT id, title, body FROM passages
  WHERE allowed_groups && $1::text[]
    AND search @@ websearch_to_tsquery('english', $2)
  ORDER BY ts_rank_cd(search, websearch_to_tsquery('english', $2)) DESC
  LIMIT $3`

/**
 * Reciprocal rank fusion. The two searches score on unrelated scales, so only
 * the positions are combined.
 */
export function fuse(lists: readonly (readonly Passage[])[], k = 60): Passage[] {
  const found = new Map<string, { passage: Passage; score: number }>()
  for (const list of lists) {
    list.forEach((passage, index) => {
      const entry = found.get(passage.id) ?? { passage, score: 0 }
      entry.score += 1 / (k + index + 1)
      found.set(passage.id, entry)
    })
  }
  return [...found.values()].sort((a, b) => b.score - a.score).map((entry) => entry.passage)
}

export async function searchPassages(
  db: Database,
  question: { text: string; embedding: number[] },
  /** From the identity provider on this request, never from the prompt. */
  readerGroups: string[],
  candidates = 60,
): Promise<Passage[]> {
  const [meaning, words] = await Promise.all([
    db.query(BY_MEANING, [readerGroups, JSON.stringify(question.embedding), candidates]),
    db.query(BY_WORDS, [readerGroups, question.text, candidates]),
  ])
  // The reranker scores these against the question and keeps the best few.
  return fuse([meaning.rows, words.rows]).slice(0, candidates)
}
