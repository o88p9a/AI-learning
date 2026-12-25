import type { CodeSample } from '../../../components/CodeExample'
import bm25Py from './bm25.py?raw'
import bm25Ts from './bm25.ts?raw'
import chunkPy from './chunk.py?raw'
import chunkTs from './chunk.ts?raw'
import citationsPy from './citations.py?raw'
import citationsTs from './citations.ts?raw'
import contextualizePy from './contextualize.py?raw'
import contextualizeTs from './contextualize.ts?raw'
import hnswPy from './hnsw.py?raw'
import hnswTs from './hnsw.ts?raw'
import hybridSql from './hybrid.sql?raw'
import ivfPy from './ivf.py?raw'
import ivfTs from './ivf.ts?raw'
import metricsPy from './metrics.py?raw'
import metricsTs from './metrics.ts?raw'
import pipelinePy from './pipeline.py?raw'
import pipelineTs from './pipeline.ts?raw'
import promptPy from './prompt.py?raw'
import promptTs from './prompt.ts?raw'
import quantizePy from './quantize.py?raw'
import quantizeTs from './quantize.ts?raw'
import rrfPy from './rrf.py?raw'
import rrfTs from './rrf.ts?raw'
import schemaSql from './schema.sql?raw'
import syncPy from './sync.py?raw'
import syncTs from './sync.ts?raw'
import vectorSearchPy from './vector_search.py?raw'
import vectorSearchTs from './vectorSearch.ts?raw'

const pair = (typescript: string, python: string): readonly CodeSample[] => [
  { language: 'TypeScript', code: typescript },
  { language: 'Python', code: python },
]

/** The displayed code is the tested files themselves, and most of it also drives the figures. */
export const EXAMPLES = {
  bm25: pair(bm25Ts, bm25Py),
  chunk: pair(chunkTs, chunkPy),
  citations: pair(citationsTs, citationsPy),
  contextualize: pair(contextualizeTs, contextualizePy),
  hnsw: pair(hnswTs, hnswPy),
  ivf: pair(ivfTs, ivfPy),
  metrics: pair(metricsTs, metricsPy),
  pipeline: pair(pipelineTs, pipelinePy),
  prompt: pair(promptTs, promptPy),
  quantize: pair(quantizeTs, quantizePy),
  rrf: pair(rrfTs, rrfPy),
  sync: pair(syncTs, syncPy),
  vectorSearch: pair(vectorSearchTs, vectorSearchPy),
  schema: [{ language: 'SQL', code: schemaSql }],
  hybrid: [{ language: 'SQL', code: hybridSql }],
}
