import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { CaseFlow } from './CaseFlow'
import type { RealCase } from './realCase'
import './frame.css'

export type View = 'idea' | 'case'

const VIEWS = [
  { id: 'idea', name: 'How it works' },
  { id: 'case', name: 'Real-world example' },
] as const satisfies readonly { id: View; name: string }[]

function ViewTabs({
  id,
  title,
  view,
  onChange,
}: {
  id: string
  title: string
  view: View
  onChange(view: View): void
}) {
  const move = (event: KeyboardEvent<HTMLButtonElement>) => {
    const target = {
      ArrowLeft: 0,
      Home: 0,
      ArrowRight: 1,
      End: 1,
    }[event.key]
    const next = target === undefined ? undefined : VIEWS[target]
    if (!next) return
    event.preventDefault()
    onChange(next.id)
    event.currentTarget.parentElement?.querySelectorAll('button')[target!]?.focus()
  }
  return (
    <div className="view-tabs" role="tablist" aria-label={`Views of: ${title}`}>
      {VIEWS.map(({ id: each, name }) => (
        <button
          key={each}
          type="button"
          role="tab"
          id={`${id}-${each}`}
          aria-selected={view === each}
          aria-controls={`${id}-panel`}
          tabIndex={view === each ? 0 : -1}
          onClick={() => onChange(each)}
          onKeyDown={move}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

function CaseIntro({ example }: { example: RealCase }) {
  return (
    <div className="case-intro">
      <strong>{example.who}</strong>
      <p>{example.story}</p>
    </div>
  )
}

interface FrameProps {
  title: string
  example: RealCase
  className?: string
  /** For the few figures whose title is a heading of the page itself. */
  heading?: 'h2' | 'h3'
}

/**
 * The frame of every diagram: its title and the two tabs. `children` draws the diagram for the
 * chosen tab. Diagrams that draw both tabs the same way use this one.
 */
export function DiagramFrame({
  title,
  example,
  className = '',
  heading: Heading = 'h3',
  children,
}: FrameProps & { children: (view: View) => ReactNode }) {
  const [view, setView] = useState<View>('idea')
  const id = useId()
  return (
    <figure className={`figure ${className}`.trim()}>
      <Heading>{title}</Heading>
      <ViewTabs id={id} title={title} view={view} onChange={setView} />
      <div
        className="diagram-view"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${view}`}
      >
        {view === 'case' && <CaseIntro example={example} />}
        {children(view)}
        {view === 'case' && <figcaption>An invented case with realistic details.</figcaption>}
      </div>
    </figure>
  )
}

/**
 * A figure with its own drawing and controls. Its real-world example is told as a flow of steps,
 * because the drawing itself has no steps to retell.
 */
export function DiagramFigure({ children, ...frame }: FrameProps & { children: ReactNode }) {
  return (
    <DiagramFrame {...frame}>
      {(view) => (
        <>
          {/* Stays mounted, so the reader's own settings are still there on the way back. */}
          <div className="diagram-view" hidden={view === 'case'}>
            {children}
          </div>
          {view === 'case' && <CaseFlow example={frame.example} />}
        </>
      )}
    </DiagramFrame>
  )
}
