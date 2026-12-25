import { expect, it } from 'vitest'
import { PATH_LESSONS } from '../path'
import { LESSONS } from '../registry'

const FILES = import.meta.glob<string>('./**/*.tsx', { query: '?raw', import: 'default', eager: true })

it('links only to lessons on the path and sections that exist', () => {
  const links = Object.values(FILES).flatMap((text) => [...text.matchAll(/#\/([\w-]+)(?:\/([\w-]+))?/g)])
  expect(links.length).toBeGreaterThan(10)
  for (const [link, id, section] of links) {
    expect(PATH_LESSONS.map((lesson) => lesson.id), link).toContain(id)
    const lesson = LESSONS.find((candidate) => candidate.id === id)
    if (lesson && section) expect(lesson.sections.map((s) => s.id), link).toContain(section)
  }
})
