import { describe, expect, it } from 'vitest'
import { attend, dot } from '../../../lib/attention'
import { embed, HEADS, sentence } from '../toyModel'
import { attention } from './attention'
import { CachedHead } from './kvCache'
import { multiHead } from './multiHead'
import { project } from './projections'
import { rotate } from './rope'
import { softmax } from './softmax'

const mutable = (matrix: readonly (readonly number[])[]) => matrix.map((row) => [...row])
const x = mutable(sentence('overloaded').map(embed))
const { query, key, value } = HEADS.describes.weights
const [wq, wk, wv] = [mutable(query), mutable(key), mutable(value)]
const expected = attend(x, HEADS.describes.weights).outputs

/** The lesson shows these files as they are, so they have to be right. */
describe('code shown in the lesson', () => {
  it('attention matches the maths behind the figures', () => {
    const { q, k, v } = project(x, wq, wk, wv)
    attention(q, k, v).forEach((row, i) =>
      row.forEach((n, j) => expect(n).toBeCloseTo(expected[i]![j]!)),
    )
  })

  it('a KV cache gives the same outputs one token at a time', () => {
    const head = new CachedHead(wq, wk, wv)
    x.forEach((token, i) =>
      head.step(token).forEach((n, j) => expect(n).toBeCloseTo(expected[i]![j]!)),
    )
  })

  it('multi-head joins heads and restores the model width', () => {
    const identity = Array.from({ length: 8 }, (_, i) =>
      Array.from({ length: 8 }, (_, j) => (i === j ? 1 : 0)),
    )
    const out = multiHead(x, [{ wq, wk, wv }, { wq, wk, wv }], identity)
    expect(out[8]).toHaveLength(8)
    expect(out[8]![1]).toBeCloseTo(expected[8]![1]!)
    expect(out[8]![5]).toBeCloseTo(expected[8]![1]!)
  })

  it('rotary scores depend only on distance', () => {
    const [q, k] = [[1, 2, 0.5, -1], [0.3, 1, 2, 1]]
    const score = (a: number, b: number) => dot(rotate(q, a), rotate(k, b))
    expect(score(7, 3)).toBeCloseTo(score(107, 103))
    expect(score(7, 3)).not.toBeCloseTo(score(7, 4))
  })

  it('softmax gives the shares quoted in the TL;DR', () => {
    expect(softmax([2, 1, 0]).map((p) => Math.round(p * 100))).toEqual([67, 24, 9])
  })
})
