export interface Brief {
  objective: string
  /** What is someone else's job, so two workers do not do the same thing. */
  outOfScope: string
  sources: string
  outputFormat: string
}

/** Each worker starts with an empty window and returns only its summary. */
export async function research(
  question: string,
  plan: (question: string) => Promise<Brief[]>,
  worker: (brief: Brief) => Promise<string>,
  combine: (question: string, findings: string[]) => Promise<string>,
  maxWorkers = 5,
) {
  const briefs = (await plan(question)).slice(0, maxWorkers)

  // One failed worker must not throw away what the others found.
  const settled = await Promise.allSettled(briefs.map(worker))
  const findings = settled.map((result, i) =>
    result.status === 'fulfilled'
      ? result.value
      : `No result for "${briefs[i]?.objective}". Say so in the answer.`,
  )
  // Many agents read, one agent writes.
  return combine(question, findings)
}
