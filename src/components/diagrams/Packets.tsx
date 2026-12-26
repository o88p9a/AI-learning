import { useEffect, useRef } from 'react'
import type { Actor } from './geometry'

export interface Packet {
  id: string
  /** The line it follows, from sender to receiver. */
  path: string
  /** Who sends it, which decides the colour. */
  actor: Actor
  /** Packets with the same turn travel together; the next turn starts when they arrive. */
  turn: number
}

const TRAVEL = 850
const REST = 700

/**
 * Dots that travel along the arrows, so you see which way data moves and in what order. They
 * make a few rounds and stop, wait while off screen, and stay away when the reader has asked
 * their system for less motion.
 */
export function Packets({
  packets,
  running,
  rounds = 3,
}: {
  packets: readonly Packet[]
  running: boolean
  rounds?: number
}) {
  const group = useRef<SVGGElement>(null)
  // As text, so that drawing the same packets again does not restart them.
  const order = packets.map((packet) => `${packet.id}@${packet.turn}`).join(' ')

  useEffect(() => {
    if (!running || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const dots = [...(group.current?.children ?? [])]
    const turns = order.split(' ').map((packet) => Number(packet.split('@').at(-1)))
    const total = (Math.max(...turns) + 1) * TRAVEL + REST
    const animations = dots.flatMap((dot, i) => {
      const start = ((turns[i] ?? 0) * TRAVEL) / total
      const end = start + TRAVEL / total
      // Not in jsdom.
      if (!dot.animate) return []
      return dot.animate(
        [
          { offset: 0, opacity: 0, strokeDashoffset: 0 },
          { offset: start, opacity: 0, strokeDashoffset: 0 },
          { offset: start + 0.01, opacity: 1, strokeDashoffset: 0, easing: 'ease-in-out' },
          { offset: end - 0.01, opacity: 1, strokeDashoffset: -1 },
          { offset: end, opacity: 0, strokeDashoffset: -1 },
          { offset: 1, opacity: 0, strokeDashoffset: -1 },
        ],
        { duration: total, iterations: rounds },
      )
    })
    return () => animations.forEach((animation) => animation.cancel())
  }, [order, running, rounds])

  return (
    <g ref={group} aria-hidden="true">
      {packets.map((packet) => (
        <g key={packet.id} className={`packet actor-${packet.actor}`}>
          {/* A dash of almost no length with round ends is a dot, and it follows any corner. */}
          <path className="packet-edge" d={packet.path} pathLength={1} />
          <path className="packet-dot" d={packet.path} pathLength={1} />
        </g>
      ))}
    </g>
  )
}
