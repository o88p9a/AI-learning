import { describe, expect, it } from 'vitest'
import { EXERCISES } from './catalog'
import {
  nodeCentre,
  restoreDesign,
  settingKey,
  startDesign,
  TALL,
  view,
  visibleWires,
  WIDE,
  wirePoints,
} from './engine'
import type { Inside } from './content/inside/types'
import type { Design, Exercise } from './types'

/** Everything a design gets wrong: missed targets and incidents it doesn't survive. */
function failures(exercise: Exercise, design: Design): string[] {
  const seen = view(design)
  return [
    ...exercise.evaluate(seen).metrics.filter((metric) => !metric.ok).map((metric) => metric.id),
    ...exercise.incidents.filter((incident) => !incident.run(seen).ok).map((incident) => incident.id),
  ]
}

const without = (design: Design, part: string): Design => ({
  ...design,
  parts: design.parts.filter((id) => id !== part),
})

describe.each(EXERCISES.map((exercise) => [exercise.id, exercise] as const))('%s', (_id, exercise) => {
  const { parts, reference } = exercise

  it('starts unsolved', () => {
    expect(failures(exercise, startDesign(exercise)).length).toBeGreaterThan(2)
  })

  it('is solved by the reference design', () => {
    expect(failures(exercise, reference)).toEqual([])
    expect(restoreDesign(exercise, reference)).toEqual({ ...reference, parts: expect.any(Array) })
  })

  it('needs every part and setting of the reference design', () => {
    for (const part of parts) {
      if (!reference.parts.includes(part.id)) continue
      if (!part.fixed) {
        expect(failures(exercise, without(reference, part.id)), `without ${part.id}`).not.toEqual([])
      }
      for (const setting of part.settings ?? []) {
        const key = settingKey(part, setting)
        for (const option of setting.options) {
          if (option.id === reference.settings[key]) continue
          const changed = { ...reference, settings: { ...reference.settings, [key]: option.id } }
          expect(failures(exercise, changed), `${key} = ${option.id}`).not.toEqual([])
        }
      }
    }
  })

  it('gives finite, honest numbers for any design', () => {
    const everything = { ...reference, parts: parts.map((part) => part.id) }
    for (const design of [startDesign(exercise), everything]) {
      for (const edge of ['min', 'max'] as const) {
        const dials = Object.fromEntries(exercise.dials.map((dial) => [dial.id, dial[edge]]))
        const { metrics, trace } = exercise.evaluate(view({ ...design, dials }))
        for (const metric of metrics) expect(`${metric.shown} ${metric.how}`).not.toMatch(/NaN|Infinity|undefined/)
        for (const span of trace.spans) {
          expect(Number.isFinite(span.ms) && span.ms >= 0, `${span.label}: ${span.ms}`).toBe(true)
          expect(design.parts, `${span.label} is traced on a part that is not there`).toContain(span.part)
        }
      }
    }
  })

  it('can look inside every part', () => {
    expect(Object.keys(exercise.inside).sort()).toEqual(parts.map((part) => part.id).sort())
    const visit = (inside: Inside) => {
      const labels = inside.steps.map(([label]) => label)
      expect(labels.length, inside.title).toBeGreaterThan(2)
      expect(new Set(labels).size, inside.title).toBe(labels.length)
      expect(inside.example.steps.length, inside.title).toBe(labels.length)
      if (inside.loop) expect(inside.loop.from).toBeLessThan(labels.length)
      for (const [, , deeper] of inside.steps) if (deeper) visit(deeper)
    }
    Object.values(exercise.inside).forEach(visit)
  })

  it('has a stop at every part in its real-world example', () => {
    const stops = new Set(exercise.walk.stops.map(([part]) => part))
    expect([...stops].sort()).toEqual(parts.map((part) => part.id).sort())
  })

  it('places incidents on parts that are on the board', () => {
    for (const design of [startDesign(exercise), reference]) {
      for (const incident of exercise.incidents) {
        expect(design.parts, incident.id).toContain(incident.run(view(design)).at)
      }
    }
  })

  it.each([WIDE, TALL])('draws no wire through a part (tall: $tall)', (layout) => {
    const { node } = layout
    expect(new Set(parts.map((part) => part.at.join())).size).toBe(parts.length)
    const at = new Map(parts.map((part) => [part.id, part.at]))
    const optional = parts.filter((part) => !part.fixed)
    const boards = [
      ...parts.map((part) => without({ ...reference, parts: parts.map((p) => p.id) }, part.id).parts),
      ...optional.flatMap((a) =>
        optional.map((b) => parts.filter((p) => p.fixed || p === a || p === b).map((p) => p.id)),
      ),
    ]
    for (const board of boards) {
      for (const wire of visibleWires(exercise, board)) {
        const points = wirePoints(at.get(wire.from)!, at.get(wire.to)!, layout)
        for (const id of board) {
          if (id === wire.from || id === wire.to) continue
          const [x, y] = nodeCentre(at.get(id)!, layout)
          const hit = points.slice(1).some(([bx, by], i) => {
            const [ax, ay] = points[i]!
            return (
              Math.max(ax, bx) > x - node.width / 2 &&
              Math.min(ax, bx) < x + node.width / 2 &&
              Math.max(ay, by) > y - node.height / 2 &&
              Math.min(ay, by) < y + node.height / 2
            )
          })
          expect(hit, `${wire.from} to ${wire.to} crosses ${id}`).toBe(false)
        }
      }
    }
  })
})

describe('restoreDesign', () => {
  it('ignores anything it does not know', () => {
    const exercise = EXERCISES[0]!
    const saved = { parts: ['store', 'gone'], settings: { 'model.tier': 'huge' }, dials: { turns: 999 } }
    const design = restoreDesign(exercise, saved)
    expect(design.parts).toContain('store')
    expect(design.parts).not.toContain('gone')
    expect(design.settings).toEqual(startDesign(exercise).settings)
    expect(design.dials).toEqual(startDesign(exercise).dials)
    expect(restoreDesign(exercise, 'nonsense')).toEqual(startDesign(exercise))
  })
})
