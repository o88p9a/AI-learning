import { readFileSync } from 'node:fs'
import { cleanup, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Lane } from '../../components/diagrams/SequenceDiagram'
import type { SysSpec, SysStep } from '../../components/diagrams/SystemDiagram'
import { DrillDownProvider } from '../../components/drill/DrillDown'
import { EXERCISES } from '../../exercises/catalog'
import { PATH_LESSONS } from '../path'
import { LESSONS } from '../registry'
import { STEPS } from './steps'
import { TOPICS } from './topics'

afterEach(cleanup)

const files = import.meta.glob<Record<string, unknown>>('./*/diagrams.{ts,tsx}', { eager: true })
const exported = Object.values(files).flatMap((file) =>
  Object.entries(file).map(([name, value]) => ({ name, value, file })),
)
const drawings = exported.flatMap(({ name, value, file }) =>
  typeof value === 'object' && value !== null && 'nodes' in value
    ? [{ name, spec: value as SysSpec, steps: file[`${name}_STEPS`] as readonly SysStep[] }]
    : [],
)
const lanes = exported.flatMap(({ name, value }) =>
  name.endsWith('LANES') ? (value as readonly Lane[]) : [],
)

describe('knowledge base diagrams', () => {
  it('finds the diagrams', () => {
    expect(drawings.map(({ name }) => name).sort()).toEqual(['GATE', 'STAGES', 'SYSTEM', 'WIKI'])
    expect(lanes).not.toHaveLength(0)
  })

  it.each(drawings)(
    '$name has details behind every box and explains every part',
    ({ spec, steps }) => {
      expect(
        spec.nodes.filter((node) => !TOPICS[node.topic ?? node.id]).map(({ id }) => id),
      ).toEqual([])
      const parts = [...spec.nodes, ...spec.edges].map(({ id }) => id)
      const lit = steps.flatMap(({ on }) => on)
      expect(lit.filter((id) => !parts.includes(id))).toEqual([])
      expect(parts.filter((id) => !lit.includes(id))).toEqual([])
      const boxes = spec.nodes.map(({ id }) => id)
      expect(
        spec.edges.filter(({ from, to }) => !boxes.includes(from) || !boxes.includes(to)),
      ).toEqual([])
    },
  )

  it('has details behind every lane', () => {
    expect(lanes.filter((lane) => !TOPICS[lane.topic ?? lane.id]).map(({ id }) => id)).toEqual([])
  })
})

/** Sections by page. A lesson that is planned but not on this branch has no sections yet. */
const pages = new Map<string, readonly string[] | undefined>(
  PATH_LESSONS.map(({ id }) => [id, undefined]),
)
LESSONS.forEach(({ id, sections }) =>
  pages.set(
    id,
    sections.map((section) => section.id),
  ),
)
pages.set(
  'design',
  EXERCISES.map(({ id }) => id),
)

const show = (content: ReactNode) =>
  render(<DrillDownProvider>{content}</DrillDownProvider>).container

describe('knowledge base links', () => {
  const sources = import.meta.glob<string>(['./**/*.tsx', '!./**/*.test.tsx'], {
    eager: true,
    query: '?raw',
    import: 'default',
  })
  const links = Object.entries(sources).flatMap(([file, text]) => [
    ...[...text.matchAll(/<LessonLink id="([^"]+)"(?: section="([^"]+)")?/g)].map(
      ([, page, section]) => ({ file, page: page!, section }),
    ),
    ...[...text.matchAll(/href="#\/([^/"]+)(?:\/([^"]+))?"/g)].map(([, page, section]) => ({
      file,
      page: page!,
      section,
    })),
  ])

  STEPS.forEach(({ lesson, section }) => links.push({ file: 'steps.tsx', page: lesson, section }))

  it('lead to pages and sections that exist', () => {
    expect(links.length).toBeGreaterThan(30)
    const broken = links.filter(({ page, section }) => {
      if (!pages.has(page)) return true
      const sections = pages.get(page)
      return Boolean(section && sections && !sections.includes(section))
    })
    expect(broken).toEqual([])
  })
})

describe('knowledge base details', () => {
  it.each(Object.entries(TOPICS))('%s renders', (_, topic) => {
    expect(topic.title).toBeTruthy()
    expect(show(topic.content()).textContent!.length).toBeGreaterThan(60)
  })
})

it('keeps its styles to itself, because they stay loaded on other pages', () => {
  // Vitest empties imported stylesheets, so read the file itself.
  const css = readFileSync('src/lessons/knowledge/knowledge.css', 'utf8')
  const selectors = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)]
    .flatMap(([, list]) => list!.split(/,(?![^(]*\))/))
    .map((selector) => selector.trim())
    .filter((selector) => !selector.startsWith('@'))
  expect(selectors.length).toBeGreaterThan(30)
  expect(selectors.filter((selector) => !selector.includes('.kb-'))).toEqual([])
})
