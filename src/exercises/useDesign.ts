import { useCallback, useState } from 'react'
import { restoreDesign, startDesign } from './engine'
import type { Design, Exercise } from './types'

interface Saved {
  design: Design
  /** The reference design was loaded, so solving the board no longer counts. */
  assisted: boolean
}

const storageKey = (exercise: Exercise) => `ai-learning:board:${exercise.id}`

function load(exercise: Exercise): Saved {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(exercise)) ?? 'null')
    if (typeof saved === 'object' && saved !== null && 'design' in saved) {
      return {
        design: restoreDesign(exercise, saved.design),
        assisted: 'assisted' in saved && saved.assisted === true,
      }
    }
  } catch {
    // Blocked storage or a damaged board: start with an empty one.
  }
  return { design: startDesign(exercise), assisted: false }
}

/** The learner's board, kept in this browser so a reload doesn't clear it. */
export function useDesign(exercise: Exercise) {
  const [saved, setSaved] = useState(() => load(exercise))

  const save = useCallback(
    (next: Saved) => {
      setSaved(next)
      try {
        localStorage.setItem(storageKey(exercise), JSON.stringify(next))
      } catch {
        // The board still works, it just won't survive a reload.
      }
    },
    [exercise],
  )

  return {
    ...saved,
    change: (design: Design) => save({ ...saved, design }),
    loadReference: () => save({ design: exercise.reference, assisted: true }),
    reset: () => save({ design: startDesign(exercise), assisted: false }),
  }
}
