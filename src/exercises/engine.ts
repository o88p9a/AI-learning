import type { Design, DesignView, Exercise, Part, Setting, Wire } from './types'

export const settingKey = (part: Part, setting: Setting) => `${part.id}.${setting.id}`

export function startDesign(exercise: Exercise): Design {
  const settings: Design['settings'] = {}
  for (const part of exercise.parts) {
    for (const setting of part.settings ?? []) {
      settings[settingKey(part, setting)] = setting.options[0]!.id
    }
  }
  return {
    parts: exercise.parts.filter((part) => part.fixed).map((part) => part.id),
    settings,
    dials: Object.fromEntries(exercise.dials.map((dial) => [dial.id, dial.start])),
  }
}

export function view(design: Design): DesignView {
  return {
    has: (part) => design.parts.includes(part),
    is: (setting, option) => design.settings[setting] === option,
    dial: (id) => {
      const value = design.dials[id]
      if (value === undefined) throw new Error(`Unknown dial "${id}"`)
      return value
    },
  }
}

export function toggle(design: Design, part: string): Design {
  const parts = design.parts.includes(part)
    ? design.parts.filter((id) => id !== part)
    : [...design.parts, part]
  return { ...design, parts }
}

/** Keeps only what the exercise still knows, so a board saved by an older version loads. */
export function restoreDesign(exercise: Exercise, saved: unknown): Design {
  const design = startDesign(exercise)
  if (typeof saved !== 'object' || saved === null) return design
  const { parts, settings, dials } = saved as Partial<Record<keyof Design, unknown>>

  if (Array.isArray(parts)) {
    design.parts = exercise.parts
      .filter((part) => part.fixed || parts.includes(part.id))
      .map((part) => part.id)
  }
  if (typeof settings === 'object' && settings !== null) {
    for (const part of exercise.parts) {
      for (const setting of part.settings ?? []) {
        const key = settingKey(part, setting)
        const value: unknown = Reflect.get(settings, key)
        const option = setting.options.find((candidate) => candidate.id === value)
        if (option) design.settings[key] = option.id
      }
    }
  }
  if (typeof dials === 'object' && dials !== null) {
    for (const dial of exercise.dials) {
      const value: unknown = Reflect.get(dials, dial.id)
      if (typeof value === 'number' && value >= dial.min && value <= dial.max) {
        design.dials[dial.id] = value
      }
    }
  }
  return design
}

export const visibleWires = (exercise: Exercise, parts: readonly string[]): Wire[] =>
  exercise.wires.filter(
    (wire) =>
      parts.includes(wire.from) &&
      parts.includes(wire.to) &&
      !wire.unless?.some((id) => parts.includes(id)),
  )

/* Board geometry, in the units of the diagram's viewBox. */

export const COLUMNS = 5
export const ROWS = 3

interface Size {
  width: number
  height: number
}

export interface Layout {
  cell: Size
  node: Size
  /** Turned on its side: columns run down the screen, so five of them fit on a phone. */
  tall: boolean
}

export const WIDE: Layout = {
  cell: { width: 160, height: 104 },
  node: { width: 128, height: 64 },
  tall: false,
}

export const TALL: Layout = {
  cell: { width: 116, height: 96 },
  node: { width: 104, height: 64 },
  tall: true,
}

type Point = readonly [x: number, y: number]

const flip = ([x, y]: Point): Point => [y, x]
const flipSize = ({ width, height }: Size): Size => ({ width: height, height: width })

export const boardSize = ({ cell, tall }: Layout): Size => ({
  width: (tall ? ROWS : COLUMNS) * cell.width,
  height: (tall ? COLUMNS : ROWS) * cell.height,
})

export function nodeCentre(at: Part['at'], { cell, tall }: Layout): Point {
  const [column, row] = tall ? flip(at) : at
  return [(column + 0.5) * cell.width, (row + 0.5) * cell.height]
}

/** Corners of a wire. It follows the source's row and turns in the gap before the target. */
export function wirePoints(from: Part['at'], to: Part['at'], layout: Layout): Point[] {
  if (layout.tall) {
    const { cell, node } = layout
    const turned: Layout = { cell: flipSize(cell), node: flipSize(node), tall: false }
    return wirePoints(from, to, turned).map(flip)
  }
  const { cell, node } = layout
  const [ax, ay] = nodeCentre(from, layout)
  const [bx, by] = nodeCentre(to, layout)
  const right = Math.sign(bx - ax)
  const down = Math.sign(by - ay)
  if (right === 0) {
    return [
      [ax, ay + (down * node.height) / 2],
      [bx, by - (down * node.height) / 2],
    ]
  }
  const start: Point = [ax + (right * node.width) / 2, ay]
  const end: Point = [bx - (right * node.width) / 2, by]
  if (down === 0) return [start, end]
  const turn = bx - (right * cell.width) / 2
  return [start, [turn, ay], [turn, by], end]
}
