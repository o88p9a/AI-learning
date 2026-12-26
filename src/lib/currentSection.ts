import { useEffect, useSyncExternalStore } from 'react'

/** The section in the middle of the screen, shared by the page and the outline beside it. */
let current: string | undefined
const listeners = new Set<() => void>()

function set(id: string | undefined) {
  if (id === current) return
  current = id
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useCurrentSection = (): string | undefined =>
  useSyncExternalStore(subscribe, () => current)

/** Follows which section crosses the middle of the screen. `ids` must keep its identity. */
export function useSectionSpy(ids: readonly string[], onVisit?: (id: string) => void) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          set(entry.target.id)
          onVisit?.(entry.target.id)
        }
      },
      { rootMargin: '-50% 0px -49% 0px' },
    )
    for (const id of ids) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => {
      observer.disconnect()
      set(undefined)
    }
  }, [ids, onVisit])
}
