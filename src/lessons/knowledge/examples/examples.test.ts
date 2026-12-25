import { describe, expect, it, vi } from 'vitest'
import { connectionOrder } from './coverage'
import { currentVersions, type Version } from './current'
import { nearCopies, similarity } from './duplicates'
import { checkPage, type Page } from './lint'
import { publish, score, type Index } from './publish'
import { findDrift, syncSource, type Change, type Source, type Store } from './sync'

describe('sync with a bookmark', () => {
  const document = { title: 'T', body: 'B', groups: ['all'], updatedAt: '2026-12-01' }
  const pages: Record<string, { changes: Change[]; next: string; more: boolean }> = {
    start: {
      changes: [
        { id: 'a', document },
        { id: 'b', document },
      ],
      next: 'c1',
      more: true,
    },
    c1: { changes: [{ id: 'b' }], next: 'c2', more: false },
    c2: { changes: [], next: 'c2', more: false },
  }
  const source: Source = { name: 'wiki', changesSince: async (cursor) => pages[cursor ?? 'start']! }

  const memory = () => {
    const documents = new Map<string, Change>()
    let saved: string | null = null
    const store: Store = {
      cursor: async () => saved,
      commit: vi.fn(async (_name: string, changes: Change[], cursor: string) => {
        for (const change of changes) {
          if (change.document) documents.set(change.id, change)
          else documents.delete(change.id)
        }
        saved = cursor
      }),
    }
    return { store, documents }
  }

  it('reads all pages, and does nothing new the second time', async () => {
    const { store, documents } = memory()
    expect(await syncSource(source, store)).toEqual({ saved: 2, deleted: 1 })
    expect([...documents.keys()]).toEqual(['a'])
    expect(await syncSource(source, store)).toEqual({ saved: 0, deleted: 0 })
    expect([...documents.keys()]).toEqual(['a'])
  })

  it('goes on from the last saved bookmark after a crash', async () => {
    const { store, documents } = memory()
    const crashing: Source = {
      name: 'wiki',
      changesSince: async (cursor) => {
        if (cursor === 'c1') throw new Error('connection lost')
        return source.changesSince(cursor)
      },
    }
    await expect(syncSource(crashing, store)).rejects.toThrow('connection lost')
    expect(await syncSource(source, store)).toEqual({ saved: 0, deleted: 1 })
    expect([...documents.keys()]).toEqual(['a'])
  })

  it('finds what the events missed', () => {
    const inSource = new Map([
      ['a', 'v2'],
      ['b', 'v1'],
      ['c', 'v1'],
    ])
    const inStore = new Map([
      ['a', 'v1'],
      ['b', 'v1'],
      ['old', 'v1'],
    ])
    expect(findDrift(inSource, inStore)).toEqual({
      missing: ['c'],
      outdated: ['a'],
      orphaned: ['old'],
    })
  })
})

describe('choosing the current version', () => {
  const page = (
    id: string,
    authority: number,
    validFrom: string,
    validUntil?: string,
  ): Version => ({
    id,
    topic: 'refunds',
    authority,
    validFrom,
    validUntil,
  })
  const pick = (...pages: Version[]) => {
    const { current, retired } = currentVersions(pages, '2026-12-25')
    expect(current.length + retired.length).toBe(pages.length)
    return current.map(({ id }) => id)
  }

  it('prefers the official source to a newer copy, in any order', () => {
    const official = page('official', 1, '2026-01-01')
    const wiki = page('wiki', 2, '2026-11-01')
    expect(pick(official, wiki)).toEqual(['official'])
    expect(pick(wiki, official)).toEqual(['official'])
  })

  it('takes the newest of equal sources, but not one from the future', () => {
    expect(
      pick(
        page('old', 1, '2024-01-01'),
        page('new', 1, '2026-01-01'),
        page('next', 1, '2027-01-01'),
      ),
    ).toEqual(['new'])
  })

  it('ends a page on the day it is no longer valid', () => {
    expect(pick(page('ended', 1, '2024-01-01', '2026-12-25'))).toEqual([])
    expect(pick(page('last-day', 1, '2024-01-01', '2026-12-26'))).toEqual(['last-day'])
  })
})

describe('finding copies', () => {
  it('scores identical texts 1 and unrelated ones 0', () => {
    expect(similarity('Return a plan within 30 days', 'return a plan, within 30 days!')).toBe(1)
    expect(similarity('Return a plan within 30 days', 'The office opens at nine')).toBe(0)
    expect(similarity('', '')).toBe(0)
  })

  it('lists each close pair once', () => {
    const texts = new Map([
      ['a', 'one two three four five'],
      ['b', 'one two three four six'],
      ['c', 'something else entirely here'],
    ])
    expect(nearCopies(texts, 0.4)).toEqual([{ a: 'a', b: 'b', score: 0.5 }])
  })
})

describe('choosing the next source', () => {
  it('counts only questions that are still open', () => {
    const order = connectionOrder([
      { name: 'drive', answers: ['1', '2'] },
      { name: 'help centre', answers: ['1', '2', '3'] },
      { name: 'tickets', answers: ['3', '4'] },
    ])
    expect(order).toEqual([
      { name: 'help centre', adds: 3 },
      { name: 'tickets', adds: 1 },
    ])
  })
})

describe('checking a page', () => {
  const good: Page = {
    title: 'Upload limits',
    body: 'On the Business plan, the limit is 10 GB per file.',
    owner: 'files-team',
    audience: 'customers',
    reviewBy: '2027-06-01',
  }
  const rules = (page: Page) => checkPage(page, '2026-12-25').map(({ rule }) => rule)

  it('accepts a complete page', () => expect(rules(good)).toEqual([]))

  it('reports missing and overdue details', () => {
    expect(rules({ title: 'X', body: 'Text.' })).toEqual(['owner', 'audience', 'review'])
    expect(rules({ ...good, reviewBy: '2026-01-01' })).toEqual(['review'])
  })

  it('reports text that only makes sense in its place', () => {
    const body = 'Limits differ, see above.\n\nThis will change soon.'
    expect(rules({ ...good, body })).toEqual(['pointer', 'vague', 'subject'])
  })
})

describe('publishing', () => {
  const index = (version: string, pages: Record<string, string[]>): Index => ({
    version,
    search: async (question) => pages[question] ?? [],
  })
  const tests = [
    { question: 'refund?', expected: ['refunds'] },
    { question: 'region?', expected: ['regions'] },
    { question: 'weather?', expected: [] },
  ]
  const live = index('v1', { 'refund?': ['refunds'] })

  it('passes a question without an answer only if nothing is found', async () => {
    expect(await score(index('x', { 'weather?': ['refunds'] }), tests)).toEqual({
      share: 0,
      failed: ['refund?', 'region?', 'weather?'],
    })
  })

  it('switches when nothing broke', async () => {
    const switchTo = vi.fn(async () => {})
    const better = index('v2', { 'refund?': ['refunds'], 'region?': ['regions'] })
    expect(await publish(live, better, tests, switchTo)).toEqual({ published: true, broken: [] })
    expect(switchTo).toHaveBeenCalledWith('v2')
  })

  it('stops when one question broke, even if another was fixed', async () => {
    const switchTo = vi.fn(async () => {})
    const swapped = index('v2', { 'region?': ['regions'] })
    expect(await publish(live, swapped, tests, switchTo)).toEqual({
      published: false,
      broken: ['refund?'],
    })
    expect(switchTo).not.toHaveBeenCalled()
  })
})
