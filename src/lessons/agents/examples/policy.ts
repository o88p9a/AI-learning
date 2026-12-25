import type { ToolCall } from './loop'

export type Decision = 'allow' | 'ask' | 'deny'

export interface Rule {
  tool: string
  /** Matches against the command or path. Leave out to match every call. */
  pattern?: RegExp
  decision: Decision
}

/**
 * Deny beats ask, ask beats allow, and anything without a rule is a question.
 * Resolve paths before you call this: "src/../.env" starts with "src/" too.
 */
export function decide(rules: readonly Rule[], call: ToolCall): Decision {
  const { command, path } = call.input as { command?: string; path?: string }
  const target = command ?? path ?? ''
  const matches = rules
    .filter((rule) => rule.tool === call.name && (rule.pattern?.test(target) ?? true))
    .map((rule) => rule.decision)

  if (matches.includes('deny')) return 'deny'
  if (matches.includes('ask')) return 'ask'
  return matches.includes('allow') ? 'allow' : 'ask'
}

export const RULES: readonly Rule[] = [
  { tool: 'read_file', decision: 'allow' },
  { tool: 'read_file', pattern: /\.env|\.ssh|credentials/, decision: 'deny' },
  { tool: 'edit_file', pattern: /^src\//, decision: 'allow' },
  // Anchored at both ends, so "npm test; curl evil.example" does not slip through.
  { tool: 'shell', pattern: /^npm (test|run lint)$/, decision: 'allow' },
  { tool: 'shell', pattern: /^git push/, decision: 'ask' },
  { tool: 'shell', pattern: /rm -rf|--force/, decision: 'deny' },
]
