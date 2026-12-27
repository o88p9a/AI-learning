import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Lane, Message } from '../../components/diagrams/SequenceDiagram'
import type { RealCase } from '../../components/diagrams/realCase'
import type { SysSpec, SysStep, Variant } from '../../components/diagrams/SystemDiagram'
import { DrillDownProvider } from '../../components/drill/DrillDown'
import { Diagram, Sequence } from './diagram'
import { TOPICS, topicFor } from './topics'

afterEach(cleanup)

const files = import.meta.glob<Record<string, unknown>>('./*/diagrams.ts', { eager: true })

const isSpec = (value: unknown): value is SysSpec =>
  typeof value === 'object' && value !== null && 'nodes' in value
const isList = (value: unknown, key: string): value is readonly object[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'object' && key in item)

/** Every exported drawing with its steps, found by the naming pattern X and X_STEPS. */
const drawings = Object.entries(files).flatMap(([file, exported]) =>
  Object.entries(exported).flatMap(([name, value]) => {
    if (isSpec(value)) {
      return [
        {
          name: `${file} ${name}`,
          spec: value,
          steps: (exported[`${name}_STEPS`] ?? []) as readonly SysStep[],
        },
      ]
    }
    if (!isList(value, 'spec')) return []
    return (value as readonly Variant[]).map((v) => ({
      name: `${file} ${name} ${v.id}`,
      spec: v.spec,
      steps: v.steps,
    }))
  }),
)
const lanes = Object.entries(files).flatMap(([file, exported]) =>
  Object.entries(exported).flatMap(([name, value]) =>
    isList(value, 'actor') ? [{ name: `${file} ${name}`, lanes: value as readonly Lane[] }] : [],
  ),
)

describe('agent diagrams', () => {
  it.each(drawings)('$name has details behind every box', ({ spec }) => {
    expect(
      spec.nodes.filter((node) => !TOPICS[node.topic ?? node.id]).map((node) => node.id),
    ).toEqual([])
  })

  it.each(drawings)('$name explains every part in its steps', ({ spec, steps }) => {
    const parts = [...spec.nodes, ...spec.edges].map(({ id }) => id)
    const lit = steps.flatMap(({ on }) => on)
    expect(lit.filter((id) => !parts.includes(id))).toEqual([])
    expect(parts.filter((id) => !lit.includes(id))).toEqual([])
    const ids = spec.nodes.map(({ id }) => id)
    expect(spec.edges.filter(({ from, to }) => !ids.includes(from) || !ids.includes(to))).toEqual(
      [],
    )
  })

  it.each(lanes)('$name has details behind every lane', (group) => {
    expect(
      group.lanes.filter((lane) => !TOPICS[lane.topic ?? lane.id]).map(({ id }) => id),
    ).toEqual([])
  })
})

describe('topics', () => {
  it.each(Object.keys(TOPICS))('%s opens, and so do the boxes in it', (key) => {
    const topic = topicFor(key)!
    const { container } = render(<DrillDownProvider>{topic.content}</DrillDownProvider>)
    expect(container.querySelector('p')?.textContent).toBeTruthy()
    // Only the box that stands for the topic itself stays closed.
    const closed = container.querySelectorAll('.sys-node:not([role="button"])')
    expect([...closed].map((box) => box.textContent).slice(1)).toEqual([])
  })

  const example: RealCase = {
    who: 'A café',
    story: 'A story',
    steps: [['Case', 'Case text']],
  }

  it('goes from a box to its topic and on to the next one', () => {
    HTMLDialogElement.prototype.showModal = vi.fn()
    const spec: SysSpec = {
      height: 80,
      nodes: [{ id: 'tool', label: 'Tools', x: 100, y: 40 }],
      edges: [],
    }
    render(
      <DrillDownProvider>
        <Diagram title="Test" example={example} spec={spec} steps={[{ title: 'Step', text: 'Text', on: ['tool'] }]} />
      </DrillDownProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Tools, open details' }))
    expect(screen.getByRole('heading', { name: 'Tools', hidden: true })).toBeTruthy()
    fireEvent.keyDown(
      screen.getByRole('button', { name: 'A tool request, open details', hidden: true }),
      { key: 'Enter' },
    )
    expect(screen.getByRole('heading', { name: 'A tool request', hidden: true })).toBeTruthy()
  })

  it('opens a message of a sequence diagram', () => {
    HTMLDialogElement.prototype.showModal = vi.fn()
    const message: Message = {
      from: 'a',
      to: 'b',
      label: 'hello',
      title: 'Say hello',
      text: 'A greeting',
      code: 'hi()',
    }
    const pair: readonly Lane[] = [
      { id: 'a', label: 'A', actor: 'model' },
      { id: 'b', label: 'B', actor: 'code' },
    ]
    render(
      <DrillDownProvider>
        <Sequence title="Test" example={example} lanes={pair} messages={[message]} />
      </DrillDownProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Say hello, open details' }))
    expect(screen.getAllByText('hi()')).toHaveLength(2)
  })
})
