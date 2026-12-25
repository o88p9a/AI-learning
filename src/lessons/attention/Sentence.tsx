import { useLayoutEffect, useRef, useState } from 'react'
import { usePairDrill } from './calculations'
import { isStrong, percent } from './format'
import type { Ending, HeadId } from './toyModel'
import { HEADS } from './toyModel'
import type { AttentionState } from './useAttention'

export function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange(value: NoInfer<T>): void
}) {
  return (
    <div className="choice" role="group" aria-label={legend}>
      <span className="choice-legend">{legend}</span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export const ENDINGS: readonly { value: Ending; label: string }[] = [
  { value: 'overloaded', label: 'overloaded' },
  { value: 'malformed', label: 'malformed' },
]

export const HEAD_OPTIONS = (Object.keys(HEADS) as HeadId[]).map((value) => ({
  value,
  label: HEADS[value].name,
}))

export function Tokens({ state }: { state: AttentionState }) {
  const { tokens, focus, setFocus, result } = state
  return tokens.map((token, i) => {
    const weight = result.weights[focus]?.[i] ?? 0
    const future = i > focus
    return (
      <button
        // Tokens repeat, and their position is their identity.
        key={i}
        type="button"
        className={`token ${isStrong(weight) ? 'strong' : ''} ${future ? 'future' : ''}`}
        style={{ '--w': weight }}
        aria-pressed={i === focus}
        title={
          future ? `${token}: not visible to “${tokens[focus]}”` : `${token}: ${percent(weight)}`
        }
        onClick={() => setFocus(i)}
      >
        {token}
      </button>
    )
  })
}

/** The sentence that stays on screen while the lesson scrolls under it. */
export function SentenceBar({ state }: { state: AttentionState }) {
  const bar = useRef<HTMLDivElement>(null)
  const { focus } = state

  useLayoutEffect(() => {
    const element = bar.current
    const token = element?.children[focus]
    if (!element || !(token instanceof HTMLElement)) return
    element.scrollLeft = token.offsetLeft - (element.clientWidth - token.offsetWidth) / 2
  }, [focus])

  return (
    <div className="sentence-bar">
      <div
        className="sentence-scroll"
        ref={bar}
        role="group"
        aria-label="Choose the token that is attending"
      >
        <Tokens state={state} />
      </div>
    </div>
  )
}

interface Arc {
  path: string
  weight: number
}

/** The opening figure: the sentence with an arc back to everything it reads. */
export function ArcSentence({ state }: { state: AttentionState }) {
  const { tokens, focus, result } = state
  const box = useRef<HTMLDivElement>(null)
  const [arcs, setArcs] = useState<Arc[]>([])

  useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    const measure = () => {
      const outer = element.getBoundingClientRect()
      const rects = [...element.querySelectorAll('.token')].map((t) => t.getBoundingClientRect())
      const from = rects[focus]
      const first = rects[0]
      const last = rects.at(-1)
      if (!from || !first || !last) return
      // On narrow screens the sentence becomes a column and arcs bulge sideways.
      const stacked = last.top > first.bottom
      const right = Math.max(...rects.map((r) => r.right)) - outer.left + 8

      setArcs(
        rects.slice(0, focus).map((to, i) => {
          const weight = result.weights[focus]?.[i] ?? 0
          if (stacked) {
            const y1 = from.top + from.height / 2 - outer.top
            const y2 = to.top + to.height / 2 - outer.top
            const reach = right + Math.min((y1 - y2) * 0.5, outer.width - right - 8) * 1.3
            const start = from.right - outer.left + 4
            const end = to.right - outer.left + 4
            return { weight, path: `M${start} ${y1}C${reach} ${y1} ${reach} ${y2} ${end} ${y2}` }
          }
          const x1 = from.left + from.width / 2 - outer.left
          const x2 = to.left + to.width / 2 - outer.left
          const y = from.top - outer.top - 4
          const top = y - Math.min((x1 - x2) * 0.42, y * 1.25)
          return { weight, path: `M${x1} ${y}C${x1} ${top} ${x2} ${top} ${x2} ${y}` }
        }),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    void document.fonts.ready.then(measure)
    return () => observer.disconnect()
  }, [tokens, focus, result])

  return (
    <div className="arc-sentence" ref={box}>
      <svg aria-hidden="true">
        {arcs.map((arc, i) => (
          <path
            key={i}
            d={arc.path}
            strokeWidth={1 + arc.weight * 13}
            opacity={0.3 + arc.weight * 0.7}
          />
        ))}
      </svg>
      <div className="arc-tokens" role="group" aria-label="Choose the token that is attending">
        <Tokens state={state} />
      </div>
    </div>
  )
}

/** The same information as the arcs, in words. */
export function Readout({ state }: { state: AttentionState }) {
  const { tokens, focus, result } = state
  const row = result.weights[focus] ?? []
  const visible = row.slice(0, focus + 1)
  const top = visible
    .map((weight, i) => ({ weight, token: tokens[i] ?? '' }))
    .sort((a, b) => b.weight - a.weight)
  const even = visible.length > 1 && Math.max(...visible) - Math.min(...visible) < 0.001

  const openPair = usePairDrill(state)
  const strongest = row.indexOf(Math.max(...row))

  return (
    <div className="readout">
      <p role="status">
        {focus === 0
          ? `“${tokens[0]}” comes first, so it can only attend to itself.`
          : even
            ? `“${tokens[focus]}” asks nothing in this head, so its attention spreads evenly over ${visible.length} tokens.`
            : `“${tokens[focus]}” attends to ${top
                .slice(0, 3)
                .map((entry) => `${entry.token} ${percent(entry.weight)}`)
                .join(', ')}.`}
      </p>
      <button type="button" className="chip drillable" onClick={() => openPair(focus, strongest)}>
        See how {percent(row[strongest] ?? 0)} is calculated
      </button>
    </div>
  )
}
