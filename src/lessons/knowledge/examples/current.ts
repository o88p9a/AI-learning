export interface Version {
  id: string
  /** Which question or rule the page is about, for example "refund-policy". */
  topic: string
  /** Lower wins. Decided by people: 1 is the official source for the topic. */
  authority: number
  /** ISO dates, so that they sort as text. */
  validFrom: string
  validUntil?: string
}

/** One page per topic: in force today, then the most official, then the newest. */
export function currentVersions<T extends Version>(pages: readonly T[], today: string) {
  const best = new Map<string, T>()
  const retired: T[] = []
  for (const page of pages) {
    const inForce = page.validFrom <= today && (!page.validUntil || today < page.validUntil)
    const rival = best.get(page.topic)
    const wins =
      !rival ||
      page.authority < rival.authority ||
      (page.authority === rival.authority && page.validFrom > rival.validFrom)
    if (!inForce || !wins) {
      retired.push(page)
      continue
    }
    if (rival) retired.push(rival)
    best.set(page.topic, page)
  }
  return { current: [...best.values()], retired }
}
