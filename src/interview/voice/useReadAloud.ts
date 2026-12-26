import { useCallback, useEffect, useRef, useState } from 'react'

/** Chrome goes silent after about 15 seconds of one utterance, so each sentence gets its own. */
function sentences(text: string): string[] {
  if (!('Segmenter' in Intl)) return [text]
  return Array.from(new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text), ({ segment }) =>
    segment.trim(),
  ).filter(Boolean)
}

/** Reads one text at a time with the voice of the device. */
export function useReadAloud() {
  const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
  const [reading, setReading] = useState<string | null>(null)
  // Chrome drops the events of an utterance that nothing refers to.
  const queue = useRef<SpeechSynthesisUtterance[]>([])

  const stop = useCallback(() => {
    // Without this, cancelling would report the end of the old text after a new one has started.
    for (const part of queue.current) part.onend = part.onerror = null
    queue.current = []
    if (supported) speechSynthesis.cancel()
    setReading(null)
  }, [supported])

  const read = useCallback(
    (id: string, text: readonly string[]) => {
      stop()
      queue.current = text.flatMap(sentences).map((sentence) => {
        const part = new SpeechSynthesisUtterance(sentence)
        part.lang = 'en-US'
        part.onerror = stop
        return part
      })
      const last = queue.current.at(-1)
      if (!last) return
      last.onend = stop
      setReading(id)
      for (const part of queue.current) speechSynthesis.speak(part)
    },
    [stop],
  )

  // Speech outlives the page it came from.
  useEffect(() => stop, [stop])

  return { supported, reading, read, stop }
}
