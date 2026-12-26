import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { LESSONS } from '../../lessons/registry'
import { search, type SearchEntry } from './searchIndex'

const SHOWN = 12
const LOUPE = 'M8.5 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM12.6 12.6 17.5 17.5'

/** Shown before anything is typed. */
const SUGGESTIONS: readonly SearchEntry[] = LESSONS.slice(0, 3).map(({ id, title }) => ({
  href: `#/${id}`,
  title,
  place: 'Start here',
  whole: true,
}))

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.closest('input, textarea, select') !== null

/** Finds lessons, their sections, exercises and interview questions by title. Opens with Ctrl+K, Cmd+K or a slash. */
export function Search() {
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const id = useId()

  const typed = query.trim() !== ''
  const found = typed ? search(query).slice(0, SHOWN) : SUGGESTIONS

  const open = () => {
    setQuery('')
    setSelected(0)
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  useEffect(() => {
    const shortcut = (event: globalThis.KeyboardEvent) => {
      const k = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'
      const slash = event.key === '/' && !isTyping(event.target)
      if (!k && !slash) return
      event.preventDefault()
      open()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  useEffect(() => {
    list.current?.children[selected]?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  const keys = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step && found.length > 0) {
      event.preventDefault()
      setSelected((selected + step + found.length) % found.length)
    }
    const entry = found[selected]
    if (event.key === 'Enter' && entry) {
      event.preventDefault()
      close()
      window.location.hash = entry.href
    }
  }

  return (
    <>
      <button type="button" className="search-button" aria-label="Search" onClick={open}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d={LOUPE} />
        </svg>
        <span>Search</span>
        <kbd>/</kbd>
      </button>
      <dialog ref={dialog} className="search" aria-label="Search" closedby="any">
        <div className="search-top">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={LOUPE} />
          </svg>
          <input
            type="search"
            value={query}
            placeholder="Search lessons, exercises and questions"
            aria-label="Search lessons, exercises and questions"
            role="combobox"
            aria-expanded={found.length > 0}
            aria-controls={`${id}-results`}
            aria-activedescendant={found[selected] ? `${id}-${selected}` : undefined}
            autoComplete="off"
            autoFocus
            onChange={(event) => {
              setQuery(event.currentTarget.value)
              setSelected(0)
            }}
            onKeyDown={keys}
          />
          <button type="button" className="chip" onClick={close}>
            Close
          </button>
        </div>
        <div ref={list} className="search-results" id={`${id}-results`} role="listbox" aria-label="Results">
          {found.map((entry, i) => (
            <a
              key={entry.href}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === selected}
              href={entry.href}
              tabIndex={-1}
              onClick={close}
              onMouseMove={() => setSelected(i)}
            >
              <span>{entry.title}</span>
              <span className="search-place">{entry.place}</span>
            </a>
          ))}
        </div>
        <p role="status" className={typed && found.length === 0 ? 'search-empty' : 'visually-hidden'}>
          {!typed
            ? ''
            : found.length === 0
              ? `Nothing matches “${query.trim()}”. Try a single word, such as “token” or “chunk”.`
              : `${found.length} results`}
        </p>
      </dialog>
    </>
  )
}
