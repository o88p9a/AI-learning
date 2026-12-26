import { useCallback, useEffect, useState, type KeyboardEvent } from 'react'

export interface Player {
  index: number
  count: number
  playing: boolean
  /** How long the current step stays on screen while playing, in milliseconds. */
  duration: number
  /** Selects a step and stops playing, because the reader has taken over. */
  go(index: number): void
  /** Starts from the current step, or from the first one after the end. */
  play(): void
  pause(): void
  /** For the element around the picture: opening one of its parts pauses the steps. */
  pauseOnOpen: {
    onClickCapture(): void
    onKeyDownCapture(event: KeyboardEvent): void
  }
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length

/** Time to read a step at a calm pace, plus a moment to look at the picture. */
export const readingTime = (text: string): number =>
  Math.min(12_000, Math.max(3_000, 1_800 + words(text) * 260))

/**
 * The position in a diagram that is explained step by step, and the timer that moves it on.
 * `texts` holds what the reader sees at each step, so longer steps stay longer.
 */
export function usePlayer(texts: readonly string[], autoPlay = false): Player {
  const [state, setState] = useState({ index: 0, playing: autoPlay })
  const count = texts.length
  // A diagram can swap its steps for a shorter list.
  const index = Math.min(state.index, Math.max(0, count - 1))
  const playing = state.playing && count > 1
  const duration = readingTime(texts[index] ?? '')

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => setState(index < count - 1 ? { index: index + 1, playing: true } : { index, playing: false }),
      duration,
    )
    return () => clearTimeout(timer)
  }, [playing, index, count, duration])

  const pause = useCallback(
    () => setState((current) => (current.playing ? { ...current, playing: false } : current)),
    [],
  )

  useEffect(() => {
    if (!playing) return
    const hide = () => document.hidden && pause()
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [playing, pause])

  return {
    index,
    count,
    playing,
    duration,
    go: (next) => setState({ index: Math.max(0, Math.min(count - 1, next)), playing: false }),
    play: () => setState({ index: index === count - 1 ? 0 : index, playing: true }),
    pause,
    pauseOnOpen: {
      onClickCapture: pause,
      onKeyDownCapture: ({ key }) => {
        if (key === 'Enter' || key === ' ') pause()
      },
    },
  }
}
