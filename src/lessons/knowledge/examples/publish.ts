export interface TestQuestion {
  question: string
  /** Pages that answer it. Empty when the right reply is "I don't know". */
  expected: readonly string[]
}

export interface Index {
  version: string
  /** Page ids, best first. Returns nothing when no page fits. */
  search(question: string): Promise<string[]>
}

/** The share of questions where a right page is among the first results. */
export async function score(index: Index, tests: readonly TestQuestion[], k = 5) {
  const failed: string[] = []
  for (const { question, expected } of tests) {
    const found = (await index.search(question)).slice(0, k)
    const passed =
      expected.length === 0 ? found.length === 0 : expected.some((id) => found.includes(id))
    if (!passed) failed.push(question)
  }
  return { share: 1 - failed.length / tests.length, failed }
}

/** Builds beside the live version and switches only if nothing got worse. */
export async function publish(
  live: Index,
  candidate: Index,
  tests: readonly TestQuestion[],
  switchTo: (version: string) => Promise<void>,
) {
  const [before, after] = await Promise.all([score(live, tests), score(candidate, tests)])
  const broken = after.failed.filter((question) => !before.failed.includes(question))
  if (broken.length > 0) return { published: false, broken }
  await switchTo(candidate.version)
  return { published: true, broken }
}
