import type { Actor } from './geometry'

/** Drawn around 0,0 on a 10 by 10 field, so the shape says who acts without relying on colour. */
const ICONS: Record<Actor, string> = {
  person: 'M0-4.6a2.1 2.1 0 1 0 .01 0zM-4 4.4a4 4 0 0 1 8 0z',
  model: 'M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3z',
  code: 'M-1.8-3.4-5 0l3.2 3.4M1.8-3.4 5 0 1.8 3.4',
  world: 'M-4.6 0a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0-9.2 0M-4.6 0h9.2M0-4.6c-3 3-3 6.2 0 9.2M0-4.6c3 3 3 6.2 0 9.2',
  data: 'M-4-3h8M-4 0h8M-4 3h5',
}

/** The badge on the corner of a box that says who does the work. */
export function ActorIcon({ actor, x, y }: { actor: Actor; x: number; y: number }) {
  return (
    <g className={`actor-icon icon-${actor}`} transform={`translate(${x} ${y})`} aria-hidden="true">
      <circle r={9} />
      <path d={ICONS[actor]} />
    </g>
  )
}
