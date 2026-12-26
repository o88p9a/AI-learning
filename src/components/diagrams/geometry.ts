/** Diagrams are drawn 360 units wide, so a phone shows them at about full size. */
export const WIDTH = 360
export const LINE_HEIGHT = 19

export type Point = readonly [x: number, y: number]

/** Who does the work. Every diagram uses the same colour for the same actor. */
export type Actor = 'model' | 'code' | 'world' | 'person' | 'data'

export const ACTOR_NAMES: Record<Actor, string> = {
  model: 'Model',
  code: 'Your code',
  world: 'Outside world',
  person: 'Person',
  data: 'Data',
}

/** `x` and `y` are the centre. A line break in the label starts a new line. */
export interface SysNode {
  id: string
  label: string
  x: number
  y: number
  w?: number
  h?: number
  actor?: Actor
  /** What opens when the box is selected. The id is used when this is left out. */
  topic?: string
}

export interface SysEdge {
  id: string
  from: string
  to: string
  label?: string
  /** Corners to pass through. Without them the line takes the simplest route. */
  via?: readonly Point[]
  /** Moves a straight line sideways, to fit two between the same boxes. */
  shift?: number
  /** Where the label goes, when the default place is taken. */
  at?: Point
  dashed?: boolean
  /** When data travels here, counted from 0. By default, in the order of the lit arrows. */
  turn?: number
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

export function boxOf(node: SysNode): Box {
  return {
    x: node.x,
    y: node.y,
    w: node.w ?? 120,
    h: node.h ?? node.label.split('\n').length * LINE_HEIGHT + 24,
  }
}

const overlap = (a: number, aSize: number, b: number, bSize: number) => {
  const start = Math.max(a - aSize / 2, b - bSize / 2)
  const end = Math.min(a + aSize / 2, b + bSize / 2)
  return end - start >= 12 ? (start + end) / 2 : undefined
}

/** The point where a line towards `target` leaves the box. */
function exit(box: Box, [tx, ty]: Point): Point {
  if (Math.abs(tx - box.x) <= box.w / 2) return [tx, box.y + (Math.sign(ty - box.y) * box.h) / 2]
  const side = box.x + (Math.sign(tx - box.x) * box.w) / 2
  return [side, Math.abs(ty - box.y) <= box.h / 2 ? ty : box.y]
}

export function route(from: SysNode, to: SysNode, edge: Pick<SysEdge, 'via' | 'shift'>): Point[] {
  const a = boxOf(from)
  const b = boxOf(to)
  const shift = edge.shift ?? 0
  const first = edge.via?.[0]
  const last = edge.via?.at(-1)
  if (edge.via && first && last) return [exit(a, first), ...edge.via, exit(b, last)]

  const x = overlap(a.x, a.w, b.x, b.w)
  if (x !== undefined) return [exit(a, [x + shift, b.y]), exit(b, [x + shift, a.y])]
  const y = overlap(a.y, a.h, b.y, b.h)
  if (y !== undefined) return [exit(a, [b.x, y + shift]), exit(b, [a.x, y + shift])]
  const corner: Point = [b.x + shift, a.y]
  return [exit(a, corner), corner, exit(b, corner)]
}

/** The path stops short of its end, and a triangle fills the gap. */
export function arrow(points: readonly Point[]): { path: string; head: string } {
  const [x, y] = points.at(-1) ?? [0, 0]
  const [px, py] = points.at(-2) ?? [0, 0]
  const length = Math.hypot(x - px, y - py) || 1
  const dx = (x - px) / length
  const dy = (y - py) / length
  const base: Point = [x - dx * 9, y - dy * 9]
  const path = [...points.slice(0, -1), base]
    .map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`)
    .join('')
  const head = `M${x} ${y}L${base[0] - dy * 5} ${base[1] + dx * 5}L${base[0] + dy * 5} ${base[1] - dx * 5}Z`
  return { path, head }
}

interface Spot {
  x: number
  y: number
  anchor: 'start' | 'middle' | 'end'
}

/**
 * Beside the longest stretch: above a horizontal line, right of a vertical one. A line moved
 * up or left by `shift` has a partner on its other side, so its label goes the opposite way.
 */
export function labelSpot(points: readonly Point[], shift = 0): Spot {
  let best: Spot & { length: number } = { x: 0, y: 0, anchor: 'middle', length: -1 }
  for (const [i, [x2, y2]] of points.entries()) {
    const previous = points[i - 1]
    if (!previous) continue
    const [x1, y1] = previous
    const length = Math.hypot(x2 - x1, y2 - y1)
    if (length <= best.length) continue
    const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1)
    best = vertical
      ? {
          x: shift < 0 ? x1 - 8 : x1 + 8,
          y: (y1 + y2) / 2 + 5,
          anchor: shift < 0 ? 'end' : 'start',
          length,
        }
      : { x: (x1 + x2) / 2, y: shift > 0 ? y1 + 18 : y1 - 7, anchor: 'middle', length }
  }
  return best
}
