import type { CodeSample } from '../../../components/CodeExample'
import loopPy from './loop.py?raw'
import loopTs from './loop.ts?raw'
import toolsPy from './tools.py?raw'
import toolsTs from './tools.ts?raw'
import mcpPy from './mcp.py?raw'
import mcpTs from './mcp.ts?raw'
import contextPy from './context.py?raw'
import contextTs from './context.ts?raw'
import policyPy from './policy.py?raw'
import policyTs from './policy.ts?raw'
import harnessPy from './harness.py?raw'
import harnessTs from './harness.ts?raw'
import teamPy from './team.py?raw'
import teamTs from './team.ts?raw'
import evalsPy from './evals.py?raw'
import evalsTs from './evals.ts?raw'
import guardPy from './guard.py?raw'
import guardTs from './guard.ts?raw'

const pair = (typescript: string, python: string): readonly CodeSample[] => [
  { language: 'TypeScript', code: typescript },
  { language: 'Python', code: python },
]

/** The displayed code is the tested files themselves. */
export const EXAMPLES = {
  loop: pair(loopTs, loopPy),
  tools: pair(toolsTs, toolsPy),
  mcp: pair(mcpTs, mcpPy),
  context: pair(contextTs, contextPy),
  policy: pair(policyTs, policyPy),
  harness: pair(harnessTs, harnessPy),
  team: pair(teamTs, teamPy),
  evals: pair(evalsTs, evalsPy),
  guard: pair(guardTs, guardPy),
}
