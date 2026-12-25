const IGNORED = new Set(
  'a an and are at be because by can do does for from get how i if in is it me mean my of on or that the this to too under was we what when which will with you your'.split(' '),
)

/** Lowercase words, minus very common ones and a plural "s". */
export function tokenize(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? []
  return words
    .filter((word) => !IGNORED.has(word))
    .map((word) => (/[^s]s$/.test(word) && word.length > 3 ? word.slice(0, -1) : word))
}

export class KeywordIndex {
  /** For every word: which passages contain it, and how often. */
  readonly postings = new Map<string, Map<number, number>>()
  private readonly lengths: number[]
  private readonly average: number

  constructor(passages: string[]) {
    const tokenized = passages.map(tokenize)
    this.lengths = tokenized.map((words) => words.length)
    this.average = this.lengths.reduce((a, b) => a + b, 0) / passages.length
    tokenized.forEach((words, id) => {
      for (const word of words) {
        const counts = this.postings.get(word) ?? new Map<number, number>()
        counts.set(id, (counts.get(id) ?? 0) + 1)
        this.postings.set(word, counts)
      }
    })
  }

  /** Rare words are worth more. */
  idf(word: string): number {
    const containing = this.postings.get(word)?.size ?? 0
    return Math.log(1 + (this.lengths.length - containing + 0.5) / (containing + 0.5))
  }

  /** Repeats help less and less (k1), and long passages are discounted (b). */
  wordScore(word: string, id: number, k1 = 1.2, b = 0.75): number {
    const count = this.postings.get(word)?.get(id) ?? 0
    const length = 1 - b + b * ((this.lengths[id] ?? 0) / this.average)
    return (this.idf(word) * count * (k1 + 1)) / (count + k1 * length)
  }

  scores(query: string): number[] {
    const words = [...new Set(tokenize(query))]
    return this.lengths.map((_, id) =>
      words.reduce((sum, word) => sum + this.wordScore(word, id), 0),
    )
  }
}
