import { useEffect, useState, type RefObject } from 'react'

/** Whether enough of an element is on screen to be watched. */
export function useInView(ref: RefObject<Element | null>, amount = 0.35): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: amount },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, amount])
  return inView
}
