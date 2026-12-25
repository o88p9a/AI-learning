import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import './DrillDown.css'

export interface DrillTopic {
  title: string
  /** Text, figures, code: anything. Diagrams in here can open further topics. */
  content: ReactNode
}

type OpenTopic = (topic: DrillTopic) => void

const DrillContext = createContext<OpenTopic>(() => {
  throw new Error('Opening a topic needs a DrillDownProvider')
})

/** Returns a function that opens a topic, on top of the current one if a topic is already open. */
export const useDrillDown = (): OpenTopic => useContext(DrillContext)

/**
 * Holds the open topics as a stack in one panel. Each level is a browser history entry, so the
 * back button (or back gesture on a phone) goes up one level instead of leaving the page.
 */
export function DrillDownProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<readonly DrillTopic[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const depth = stack.length
  const isOpen = depth > 0

  const open = useCallback<OpenTopic>(
    (topic) => {
      window.history.pushState({ drillDepth: depth + 1 }, '')
      setStack([...stack, topic])
    },
    [stack, depth],
  )

  useEffect(() => {
    // Also fires with an empty state when a link in the panel leads elsewhere, which closes it.
    const follow = (event: PopStateEvent) => {
      const state = event.state as { drillDepth?: number } | null
      setStack((current) => current.slice(0, state?.drillDepth ?? 0))
    }
    window.addEventListener('popstate', follow)
    return () => window.removeEventListener('popstate', follow)
  }, [])

  useEffect(() => {
    if (isOpen) dialog.current?.showModal()
    else if (dialog.current?.open) dialog.current.close()
  }, [isOpen])

  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>('.drill-level:last-of-type h2')?.focus()
  }, [depth])

  const goTo = (level: number) => window.history.go(level - depth)

  return (
    <DrillContext value={open}>
      {children}
      <dialog
        ref={dialog}
        className="drill"
        aria-label={stack.at(-1)?.title}
        closedby="any"
        onCancel={(event) => {
          event.preventDefault()
          goTo(0)
        }}
      >
        <div className="drill-bar">
          <nav aria-label="Levels">
            <ol>
              {stack.map((topic, i) => (
                <li key={i}>
                  {i === depth - 1 ? (
                    <span aria-current="true">{topic.title}</span>
                  ) : (
                    <button type="button" onClick={() => goTo(i + 1)}>
                      {topic.title}
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <button type="button" className="chip" onClick={() => goTo(0)}>
            Close
          </button>
        </div>
        <div className="drill-levels">
          {/* Lower levels stay mounted so that going back finds them as they were. */}
          {stack.map((topic, i) => (
            <section key={i} className="drill-level" inert={i < depth - 1}>
              <h2 tabIndex={-1}>{topic.title}</h2>
              {topic.content}
              {i > 0 && i === depth - 1 && (
                <button type="button" className="button quiet" onClick={() => goTo(i)}>
                  Back to {stack[i - 1]?.title}
                </button>
              )}
            </section>
          ))}
        </div>
      </dialog>
    </DrillContext>
  )
}

/** A button that opens a topic. Use it for the clickable parts of a custom HTML diagram. */
export function DrillButton({
  topic,
  className = 'chip',
  children,
}: {
  topic: DrillTopic
  className?: string
  children: ReactNode
}) {
  const open = useDrillDown()
  return (
    <button type="button" className={`${className} drillable`} onClick={() => open(topic)}>
      {children}
    </button>
  )
}
