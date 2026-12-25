import type { LessonMeta } from '../../registry'

const meta: LessonMeta = {
  sections: [
    { id: 'inverted', title: 'Keyword search looks words up' },
    { id: 'bm25', title: 'BM25 decides which match is best' },
    { id: 'hybrid', title: 'Hybrid search merges both lists' },
    { id: 'rerank', title: 'A reranker reads question and passage together' },
    { id: 'funnel', title: 'Search wide, then narrow down' },
    { id: 'rewrite', title: 'Sometimes the question is the problem' },
  ],
}

export default meta
