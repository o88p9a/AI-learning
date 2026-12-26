import { describe, expect, it } from 'vitest'
import { INDEX, search } from './searchIndex'
import { TERMS } from './searchTerms'

const first = (query: string) => search(query)[0]?.href

describe('search', () => {
  it('finds a lesson by its title, even while the last word is unfinished', () => {
    expect(first('context wind')).toBe('#/context-window')
    expect(first('Embeddings')).toBe('#/embeddings')
  })

  it('finds a section by the technical name that its title leaves out', () => {
    expect(first('byte pair encoding')).toBe('#/tokens/merges')
    expect(first('few-shot')).toBe('#/prompting/examples')
    expect(first('RLHF')).toBe('#/training/preferences')
    expect(search('prompt cache').map((entry) => entry.href)).toContain('#/context-window/caching')
  })

  it('needs every word to match', () => {
    expect(search('attention zebra')).toEqual([])
    expect(search('  ')).toEqual([])
  })

  it('has no terms for a page that does not exist', () => {
    const known = new Set(INDEX.map((entry) => entry.href.slice(2)))
    expect(Object.keys(TERMS).filter((key) => !known.has(key))).toEqual([])
  })
})
