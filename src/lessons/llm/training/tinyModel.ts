/** Learns which letter follows the previous two, by gradient descent. '.' starts and ends a word. */
export const LETTERS = '.abcdefghijklmnopqrstuvwxyz'

export interface Example {
  context: string
  next: number
}

export const examplesFrom = (words: string[]): Example[] =>
  words.flatMap((word) => {
    const text = `..${word}.`
    return text.slice(2).split('').map((letter, i) => ({
      context: text.slice(i, i + 2),
      next: LETTERS.indexOf(letter),
    }))
  })

const softmax = (scores: number[]): number[] => {
  const max = Math.max(...scores)
  const exps = scores.map((s) => Math.exp(s - max))
  const total = exps.reduce((a, b) => a + b, 0)
  return exps.map((e) => e / total)
}

export class TinyModel {
  /** One row of 27 scores per two-letter context. All zero at first: every letter equally likely. */
  private weights = new Map<string, number[]>()

  copy(): TinyModel {
    const model = new TinyModel()
    model.weights = new Map(this.weights)
    return model
  }

  predict(context: string): number[] {
    return softmax(this.weights.get(context) ?? LETTERS.split('').map(() => 0))
  }

  /** Average surprise: 0 is perfect, ln(27) ≈ 3.3 is guessing. */
  loss(examples: Example[]): number {
    const total = examples.reduce(
      (sum, { context, next }) => sum - Math.log(Math.max(this.predict(context)[next]!, 1e-12)),
      0,
    )
    return total / examples.length
  }

  /** One training step: predict, compare, nudge every weight against its error. */
  step(examples: Example[], learningRate: number): void {
    const gradients = new Map<string, number[]>()
    for (const { context, next } of examples) {
      const row = gradients.get(context) ?? LETTERS.split('').map(() => 0)
      this.predict(context).forEach((p, i) => {
        row[i]! += (p - (i === next ? 1 : 0)) / examples.length
      })
      gradients.set(context, row)
    }
    for (const [context, gradient] of gradients) {
      const row = this.weights.get(context) ?? gradient.map(() => 0)
      this.weights.set(context, row.map((w, i) => w - learningRate * gradient[i]!))
    }
  }

  write(random: () => number): string {
    let text = '..'
    while (text.length < 12) {
      let left = random()
      const next = LETTERS[this.predict(text.slice(-2)).findIndex((p) => (left -= p) <= 0)] ?? '.'
      if (next === '.') break
      text += next
    }
    return text.slice(2)
  }
}
