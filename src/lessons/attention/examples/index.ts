import type { CodeSample } from '../../../components/CodeExample'
import attentionPy from './attention.py?raw'
import attentionTs from './attention.ts?raw'
import kvCachePy from './kv_cache.py?raw'
import kvCacheTs from './kvCache.ts?raw'
import multiHeadPy from './multi_head.py?raw'
import multiHeadTs from './multiHead.ts?raw'
import projectionsPy from './projections.py?raw'
import projectionsTs from './projections.ts?raw'
import ropePy from './rope.py?raw'
import ropeTs from './rope.ts?raw'
import softmaxPy from './softmax.py?raw'
import softmaxTs from './softmax.ts?raw'

const pair = (typescript: string, python: string): readonly CodeSample[] => [
  { language: 'TypeScript', code: typescript },
  { language: 'Python', code: python },
]

/** The displayed code is the tested files themselves. */
export const EXAMPLES = {
  projections: pair(projectionsTs, projectionsPy),
  rope: pair(ropeTs, ropePy),
  softmax: pair(softmaxTs, softmaxPy),
  attention: pair(attentionTs, attentionPy),
  multiHead: pair(multiHeadTs, multiHeadPy),
  kvCache: pair(kvCacheTs, kvCachePy),
}
