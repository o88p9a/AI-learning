import type { ReactNode } from 'react'
import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import type { RealCase } from '../../components/diagrams/realCase'
import type { Facts } from '../../components/diagrams/Stepper'
import { DrillButton, type DrillTopic } from '../../components/drill/DrillDown'
import { FlowDiagram, type FlowNode } from '../../components/FlowDiagram'
import { findLesson } from '../registry'
import './llm.css'

/** A diagram with its title and caption, and topics that open for more detail. */
export function Figure({
  title,
  example,
  caption,
  drills = [],
  children,
}: {
  title: string
  example: RealCase
  caption?: ReactNode
  drills?: readonly DrillTopic[]
  children: ReactNode
}) {
  return (
    <DiagramFigure title={title} example={example} className="llm-figure">
      {children}
      {caption && <figcaption>{caption}</figcaption>}
      {drills.length > 0 && (
        <div className="drills">
          <span className="pick-label">Look closer</span>
          {drills.map((topic) => (
            <DrillButton key={topic.title} topic={topic}>
              {topic.title}
            </DrillButton>
          ))}
        </div>
      )}
    </DiagramFigure>
  )
}

/**
 * A step for `Flow`: its label, what happens, and optionally what opens when it is clicked and
 * what goes in, comes out and can go wrong.
 */
export type FlowStep = readonly [
  label: string,
  detail: ReactNode,
  more?: ReactNode,
  facts?: Facts,
]

const paragraph = (content: ReactNode) => (typeof content === 'string' ? <p>{content}</p> : content)

/** FlowDiagram with steps written as short tuples. */
export function Flow({
  steps,
  ...rest
}: {
  title: string
  steps: readonly FlowStep[]
  loop?: { from: number; to: number; label: string }
  caption?: ReactNode
  example: RealCase
}) {
  const nodes: FlowNode[] = steps.map(([label, detail, more, facts], i) => ({
    id: String(i),
    label,
    detail: paragraph(detail),
    more: more && paragraph(more),
    facts,
  }))
  return <FlowDiagram {...rest} steps={nodes} />
}

type Option<T extends string | number> = T | { value: T; label: string }

/** One choice out of a few, as buttons. */
export function Pick<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly Option<T>[]
  value: NoInfer<T>
  onChange(value: NoInfer<T>): void
}) {
  return (
    <div className="llm-pick" role="group" aria-label={label}>
      <span className="pick-label">{label}</span>
      {options.map((option) => {
        const item = typeof option === 'object' ? option : { value: option, label: String(option) }
        return (
          <button
            key={item.value}
            type="button"
            className="chip"
            aria-pressed={item.value === value}
            onClick={() => onChange(item.value)}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

export function Slider({
  label,
  shown,
  ...input
}: {
  label: string
  /** The value as text, with its unit. */
  shown: string
  value: number
  min: number
  max: number
  step?: number
  onChange(value: number): void
}) {
  const { onChange, ...rest } = input
  return (
    <label className="slider">
      <span>
        {label}: <strong>{shown}</strong>
      </span>
      <input
        type="range"
        {...rest}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange(checked: boolean): void
}) {
  return (
    <label className="check llm-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      {label}
    </label>
  )
}

export interface BarRow {
  label: string
  /** Length of the bar, from 0 to 1. */
  size: number
  shown: string
  /** Faded: present, but not in play. */
  off?: boolean
  onClick?(): void
}

/** Labelled horizontal bars. Rows with an onClick are buttons. */
export function Bars({ label, rows }: { label: string; rows: readonly BarRow[] }) {
  return (
    <ul className="hbars" aria-label={label}>
      {rows.map((row, i) => {
        const content = (
          <>
            <span className="hbar-label">{row.label}</span>
            <span className="hbar-track">
              <span className="bar" style={{ width: `${Math.min(1, row.size) * 100}%` }} />
            </span>
            <span className="hbar-value">{row.shown}</span>
          </>
        )
        return (
          <li key={`${i}-${row.label}`} className={row.off ? 'llm-off' : undefined}>
            {row.onClick ? (
              <button type="button" className="hbar" onClick={row.onClick}>
                {content}
              </button>
            ) : (
              <span className="hbar">{content}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Links to another lesson once it exists, and is plain text until then. */
export function LessonLink({
  id,
  section,
  optional = false,
  children,
}: {
  id: string
  section?: string
  /** For a sentence that only makes sense as a link: leaves it out until the lesson exists. */
  optional?: boolean
  children: ReactNode
}) {
  if (!findLesson(id)) return optional ? null : children
  return <a href={`#/${id}${section ? `/${section}` : ''}`}>{children}</a>
}

/** Where a claim or number comes from. */
export function Source({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href}>{children}</a>
}

export const percent = (share: number): string =>
  share >= 0.995 && share < 1
    ? '>99%'
    : share >= 0.0995 || share === 0
      ? `${Math.round(share * 100)}%`
      : share >= 0.001
        ? `${(share * 100).toFixed(1)}%`
        : '<0.1%'

/** 1234567 becomes 1.23M. */
export const compact = (value: number): string =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 }).format(value)

export const grouped = (value: number): string => new Intl.NumberFormat('en').format(value)

/** A token as readable text: line breaks and other blanks become visible. */
export const visible = (token: string): string =>
  token === '\n' ? '(new line)' : token.trim() || '(space)'
