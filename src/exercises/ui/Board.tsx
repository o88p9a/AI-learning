import { useSyncExternalStore } from 'react'
import { boardSize, nodeCentre, settingKey, TALL, visibleWires, WIDE, wirePoints } from '../engine'
import type { Design, Exercise, Part } from '../types'

const NARROW = '(max-width: 48rem)'

const subscribe = (listener: () => void) => {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

const useLayout = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches) ? TALL : WIDE

function currentSettings(part: Part, design: Design): string {
  return (part.settings ?? [])
    .map((setting) => {
      const value = design.settings[settingKey(part, setting)]
      return setting.options.find((option) => option.id === value)?.label
    })
    .join(', ')
}

interface Props {
  exercise: Exercise
  design: Design
  selected: string
  /** The part a played request is in. */
  active: string | undefined
  /** Parts where an incident got through. */
  broken: readonly string[]
  onSelect(part: string): void
}

export function Board({ exercise, design, selected, active, broken, onSelect }: Props) {
  const layout = useLayout()
  const { width, height } = boardSize(layout)
  const at = new Map(exercise.parts.map((part) => [part.id, part.at]))
  const placed = exercise.parts.filter((part) => design.parts.includes(part.id))

  return (
    <div
      className="board"
      role="group"
      aria-label="Your design"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs>
          <marker id="wire-end" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto">
            <path d="M0 0.5 7 4 0 7.5z" />
          </marker>
        </defs>
        {visibleWires(exercise, design.parts).map((wire) => {
          const points = wirePoints(at.get(wire.from)!, at.get(wire.to)!, layout)
          const lit = wire.from === active || wire.to === active
          return (
            <polyline
              key={`${wire.from}-${wire.to}`}
              points={points.map((point) => point.join()).join(' ')}
              className={`${wire.background ? 'background' : ''} ${lit ? 'active' : ''}`}
              markerEnd="url(#wire-end)"
            />
          )
        })}
      </svg>
      {placed.map((part) => {
        const [x, y] = nodeCentre(part.at, layout)
        const settings = currentSettings(part, design)
        const failed = broken.includes(part.id)
        return (
          <button
            key={part.id}
            type="button"
            className={`node ${part.id === active ? 'active' : ''} ${failed ? 'broken' : ''}`}
            aria-pressed={part.id === selected}
            onClick={() => onSelect(part.id)}
            style={{
              left: `${(x / width) * 100}%`,
              top: `${(y / height) * 100}%`,
              width: `${(layout.node.width / width) * 100}%`,
              height: `${(layout.node.height / height) * 100}%`,
            }}
          >
            <span className="node-name">{part.name}</span>
            {settings && <span className="node-settings">{settings}</span>}
            {failed && <span className="visually-hidden"> (an incident got through here)</span>}
          </button>
        )
      })}
    </div>
  )
}
