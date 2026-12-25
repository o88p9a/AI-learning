import { describe, expect, it } from 'vitest'
import { embed, HEADS, sentence, type Ending } from '../lessons/attention/toyModel'
import { attend, dot, kvCacheBytes, randomDots, softmax } from './attention'

const run = (ending: Ending, head: keyof typeof HEADS = 'describes', causal = true) =>
  attend(sentence(ending).map(embed), HEADS[head].weights, { causal })

const strongest = (row: readonly number[] = []) => row.indexOf(Math.max(...row))

describe('softmax', () => {
  it('sums to one and survives large scores', () => {
    const result = softmax([1000, 999, -Infinity])
    expect(result[0]! + result[1]!).toBeCloseTo(1)
    expect(result[0]! / result[1]!).toBeCloseTo(Math.E)
    expect(result[2]).toBe(0)
  })

  it('rejects a row with nothing to attend to', () => {
    expect(() => softmax([-Infinity])).toThrow('masked')
  })
})

describe('attend', () => {
  it('points the last word at the noun it describes', () => {
    expect(strongest(run('overloaded').weights[8])).toBe(1)
    expect(strongest(run('malformed').weights[8])).toBe(4)
  })

  it('gives future tokens zero weight under the causal mask', () => {
    run('overloaded').weights.forEach((row, i) => {
      expect(row.slice(i + 1).every((weight) => weight === 0)).toBe(true)
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1)
    })
  })

  it('leaves earlier rows untouched when a later token changes', () => {
    const [a, b] = [run('overloaded'), run('malformed')]
    expect(a.outputs.slice(0, 8)).toEqual(b.outputs.slice(0, 8))
    expect(run('overloaded', 'describes', false).outputs[1]).not.toEqual(
      run('malformed', 'describes', false).outputs[1],
    )
  })

  it('gives a different pattern for a different head', () => {
    expect(strongest(run('overloaded', 'happened').weights[8])).toBe(2)
  })

  it('leaves "it" evenly split between the two nouns', () => {
    const row = run('overloaded').weights[6]!
    expect(row[1]).toBeCloseTo(row[4]!)
  })

  it('computes outputs as the weighted sum of values', () => {
    const { weights, values, outputs } = run('overloaded')
    expect(outputs[8]![1]).toBeCloseTo(dot(weights[8]!, values.map((v) => v[1]!)))
  })
})

describe('randomDots', () => {
  it('spreads in proportion to the square root of the width', () => {
    // Over many queries the mean square of the dot product equals the width.
    for (const width of [16, 256]) {
      const dots = Array.from({ length: 200 }, (_, seed) => randomDots(width, 8, seed)).flat()
      const meanSquare = dots.reduce((sum, d) => sum + d * d, 0) / dots.length
      expect(meanSquare / width).toBeGreaterThan(0.8)
      expect(meanSquare / width).toBeLessThan(1.2)
    }
  })
})

describe('kvCacheBytes', () => {
  it('is 1 GiB for the Llama 3 8B shape at 8,192 tokens', () => {
    const shape = { layers: 32, kvHeads: 8, headWidth: 128, bytesPerNumber: 2 }
    expect(kvCacheBytes(shape, 8192)).toBe(2 ** 30)
  })
})
