export interface Block {
  id: string
  tokens: number
  /** Whether the text differs from one request to the next. */
  changes: boolean
}

/** A cache reuses the unchanged start of a prompt, and nothing after the first difference. */
export function reusable(blocks: readonly Block[]): number {
  const first = blocks.findIndex((block) => block.changes)
  const stable = first === -1 ? blocks : blocks.slice(0, first)
  return stable.reduce((sum, block) => sum + block.tokens, 0)
}

/** Input tokens processed over a chat in which every turn resends the history. */
export function tokensPerTurn(turns: number, system: number, perTurn: number): number[] {
  return Array.from({ length: turns }, (_, i) => system + (i + 1) * perTurn)
}
