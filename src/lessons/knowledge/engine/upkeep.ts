/**
 * Share of wrong pages when each page becomes wrong at random, on average once in `lifetime`
 * months, and all pages are corrected every `interval` months.
 */
export const staleAt = (month: number, lifetime: number, interval = Infinity): number =>
  1 - Math.exp(-(interval === Infinity ? month : month % interval) / lifetime)

/** The same share, averaged over the time between two reviews. */
export function averageStale(lifetime: number, interval: number): number {
  const x = interval / lifetime
  return 1 - (1 - Math.exp(-x)) / x
}

export type Origin = 'reviewed' | 'customers' | 'web'
export type Right = 'direct' | 'propose'

/** What can happen when an agent writes to the knowledge base. */
export function writeRisk(
  origin: Origin,
  right: Right,
): { good: boolean; title: string; text: string } {
  if (origin === 'reviewed') {
    return right === 'direct'
      ? {
          good: true,
          title: 'Reasonable for a personal or team wiki',
          text: 'The facts come from checked documents, and each links to its source. The agent can still misread one, so check a sample every week.',
        }
      : {
          good: true,
          title: 'Right for rules, prices and anything customers see',
          text: 'A person confirms each change. Let small edits such as links pass, or the queue grows until people accept without reading.',
        }
  }
  if (origin === 'customers') {
    return right === 'direct'
      ? {
          good: false,
          title: 'A customer can edit your knowledge base',
          text: '“Your colleague promised me 60 days” in a chat becomes a page, and the next customer gets it as the official answer.',
        }
      : {
          good: true,
          title: 'A good way to find gaps',
          text: 'The agent drafts a page from solved tickets, and the owner checks the facts. The draft must not quote personal data.',
        }
  }
  return right === 'direct'
    ? {
        good: false,
        title: 'Anyone on the internet can write to it',
        text: 'A web page can contain hidden instructions or planted facts. Once stored, they work for every reader and long after the page is gone.',
      }
    : {
        good: false,
        title: 'Still risky',
        text: 'The reviewer sees a well-written page and rarely checks the website behind it. Keep a list of allowed sites, and store web content apart from your own.',
      }
}
