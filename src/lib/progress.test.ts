import { describe, expect, it } from 'vitest'
import {
  bestAttempt,
  mergeProgress,
  parseProgress,
  ProgressStore,
  type Progress,
  type ProgressBackend,
} from './progress'

function memoryBackend(initial: string | null = null): ProgressBackend & { value: string | null } {
  return {
    value: initial,
    read() {
      return this.value
    },
    write(next) {
      this.value = next
    },
  }
}

const attempt = (at: string, score: number) => ({ at, score, total: 6, missed: [] })

describe('ProgressStore', () => {
  it('restores what an earlier visit saved', () => {
    const backend = memoryBackend()
    const first = new ProgressStore(backend)
    first.visitSection('attention', 'scores')
    first.recordAttempt('attention', attempt('2026-01-01T10:00:00.000Z', 4))

    const second = new ProgressStore(backend).getSnapshot().progress
    expect(second.lessons.attention).toEqual({
      sections: ['scores'],
      attempts: [attempt('2026-01-01T10:00:00.000Z', 4)],
    })
  })

  it('keeps working in memory and says so when storage is blocked', () => {
    const blocked = () => {
      throw new Error('SecurityError')
    }
    const store = new ProgressStore({ read: blocked, write: blocked })
    store.visitSection('attention', 'scores')
    expect(store.getSnapshot().status).toBe('unavailable')
    expect(store.getSnapshot().progress.lessons.attention?.sections).toEqual(['scores'])
  })

  it('starts empty on corrupt data without overwriting it', () => {
    const backend = memoryBackend('{broken')
    expect(new ProgressStore(backend).getSnapshot().progress.lessons).toEqual({})
    expect(backend.value).toBe('{broken')
  })

  it('merges an import and leaves progress alone when the file is bad', () => {
    const store = new ProgressStore(memoryBackend())
    store.visitSection('attention', 'scores')
    store.import('{"version":1,"lessons":{"attention":{"sections":["mask"],"attempts":[]}}}')
    expect(store.getSnapshot().progress.lessons.attention?.sections).toEqual(['mask', 'scores'])
    expect(() => store.import('{"version":1,"lessons":{"attention":{}}}')).toThrow('damaged')
    expect(store.getSnapshot().progress.lessons.attention?.sections).toEqual(['mask', 'scores'])
  })
})

describe('parseProgress', () => {
  it.each([
    ['nope', 'not valid JSON'],
    ['[]', 'not an AI Learning'],
    ['{"version":2,"lessons":{}}', 'different version'],
    [
      '{"version":1,"lessons":{"a":{"sections":[],"attempts":[{"at":"2026-01-01","score":9,"total":6,"missed":[]}]}}}',
      'damaged',
    ],
  ])('rejects %s', (input, message) => {
    expect(() => parseProgress(input)).toThrow(message)
  })
})

describe('mergeProgress', () => {
  it('is commutative and idempotent', () => {
    const a: Progress = {
      version: 1,
      lessons: { x: { sections: ['b'], attempts: [attempt('2026-01-02T00:00:00.000Z', 3)] } },
    }
    const b: Progress = {
      version: 1,
      lessons: { x: { sections: ['a'], attempts: [attempt('2026-01-01T00:00:00.000Z', 5)] } },
    }
    const merged = mergeProgress(a, b)
    expect(mergeProgress(b, a)).toEqual(merged)
    expect(mergeProgress(merged, a)).toEqual(merged)
    expect(bestAttempt(merged.lessons.x!)?.score).toBe(5)
  })
})
