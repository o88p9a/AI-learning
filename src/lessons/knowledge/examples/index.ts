import type { CodeSample } from '../../../components/CodeExample'
import coveragePy from './coverage.py?raw'
import coverageTs from './coverage.ts?raw'
import currentPy from './current.py?raw'
import currentTs from './current.ts?raw'
import duplicatesPy from './duplicates.py?raw'
import duplicatesTs from './duplicates.ts?raw'
import lintPy from './lint.py?raw'
import lintTs from './lint.ts?raw'
import page from './page.md?raw'
import publishPy from './publish.py?raw'
import publishTs from './publish.ts?raw'
import syncPy from './sync.py?raw'
import syncTs from './sync.ts?raw'

const both = (ts: string, py: string): readonly CodeSample[] => [
  { language: 'TypeScript', code: ts },
  { language: 'Python', code: py },
]

/** The code shown in the lessons. The figures run the TypeScript versions. */
export const EXAMPLES = {
  coverage: both(coverageTs, coveragePy),
  sync: both(syncTs, syncPy),
  duplicates: both(duplicatesTs, duplicatesPy),
  current: both(currentTs, currentPy),
  page: [{ language: 'Markdown', code: page }],
  lint: both(lintTs, lintPy),
  publish: both(publishTs, publishPy),
} satisfies Record<string, readonly CodeSample[]>
