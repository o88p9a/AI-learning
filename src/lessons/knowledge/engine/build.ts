import { currentVersions } from '../examples/current'
import { NEW_PAGE, RAW, type Question, type RawDoc } from './corpus'

export const TODAY = '2026-12-25'

export type StepId = 'clean' | 'filter' | 'current' | 'context' | 'words' | 'access' | 'gaps'

/** One searchable passage. Every page here is short enough to be a single passage. */
export interface Entry {
  doc: RawDoc
  /** What is indexed. */
  text: string
}

export const stripMenus = (text: string): string =>
  text
    .replace(/\[Menu\].*?\[\/Menu\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Turns the raw pages into a knowledge base for customers, with only the chosen steps. */
export function build(steps: ReadonlySet<StepId>): Entry[] {
  let docs: readonly RawDoc[] = steps.has('gaps') ? [...RAW, NEW_PAGE] : RAW
  if (steps.has('filter')) docs = docs.filter((doc) => doc.state === 'published')
  if (steps.has('access')) docs = docs.filter((doc) => doc.audience === 'everyone')
  if (steps.has('current')) docs = currentVersions(docs, TODAY).current
  return docs.map((doc) => {
    const parts = [steps.has('clean') ? stripMenus(doc.text) : doc.text.replace(/\[\/?Menu\]/g, '')]
    if (steps.has('context')) parts.unshift(`${doc.title}.`)
    if (steps.has('words') && doc.alsoCalled) parts.push(`Also: ${doc.alsoCalled.join(', ')}.`)
    return { doc, text: parts.join(' ') }
  })
}

const COMMON = new Set(
  'a an and are at be by can do does for from get have how i if in is it many my of on or our that the this to under was we what when where with you your'.split(
    ' ',
  ),
)

/** Lower case, without the most common words and plural endings. */
export const terms = (text: string): string[] =>
  (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => !COMMON.has(word))
    .map((word) => (word.length > 3 ? word.replace(/(?<!s)s$/, '') : word))

export interface Hit {
  entry: Entry
  score: number
  matched: readonly string[]
}

const K1 = 1.2
const B = 0.75

/** Keyword search with BM25 scores. */
export function search(entries: readonly Entry[], question: string): Hit[] {
  const pages = entries.map((entry) => terms(entry.text))
  const average = pages.reduce((sum, words) => sum + words.length, 0) / pages.length
  const wanted = [...new Set(terms(question))]
  return entries
    .map((entry, i) => {
      const words = pages[i]!
      let score = 0
      const matched = wanted.filter((term) => {
        const count = words.filter((word) => word === term).length
        if (count === 0) return false
        const pagesWith = pages.filter((page) => page.includes(term)).length
        const rarity = Math.log(1 + (pages.length - pagesWith + 0.5) / (pagesWith + 0.5))
        const length = 1 - B + (B * words.length) / average
        score += (rarity * count * (K1 + 1)) / (count + K1 * length)
        return true
      })
      return { entry, score, matched }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
}

export type Outcome = 'right' | 'outdated' | 'unofficial' | 'leaked' | 'wrong' | 'nothing'

/** What a customer would be told, judged by the page that came first. */
export function outcome(question: Question, hits: readonly Hit[]): Outcome {
  const doc = hits[0]?.entry.doc
  if (!doc) return 'nothing'
  if (doc.audience !== 'everyone') return 'leaked'
  if (doc.id === question.answer) return 'right'
  if (doc.state !== 'published') return 'unofficial'
  const answer = RAW.find(({ id }) => id === question.answer)
  return answer?.topic === doc.topic ? 'outdated' : 'wrong'
}
