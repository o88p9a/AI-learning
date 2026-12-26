import { useCallback, useEffect, useRef, useState } from 'react'
import {
  explainError,
  findRecognition,
  installRecognition,
  recognitionPlace,
  speechLanguage,
  startDictation,
  type Place,
} from './dictation'

export type Listening = 'off' | 'on' | 'stopping'
export type Download = 'none' | 'running' | 'failed'

export function useDictation(onText: (text: string) => void) {
  const [Recognition] = useState(() => findRecognition())
  const [listening, setListening] = useState<Listening>('off')
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const [place, setPlace] = useState<Place>('browser')
  const [download, setDownload] = useState<Download>('none')
  const session = useRef<ReturnType<typeof startDictation> | null>(null)
  const heard = useRef(onText)

  useEffect(() => {
    heard.current = onText
  }, [onText])

  useEffect(() => {
    let shown = true
    if (Recognition) {
      void recognitionPlace(Recognition, speechLanguage()).then((found) => {
        if (shown) setPlace(found)
      })
    }
    return () => {
      shown = false
      session.current?.cancel()
      session.current = null
    }
  }, [Recognition])

  useEffect(() => {
    if (listening !== 'on') return
    const timer = setInterval(() => setSeconds((past) => past + 1), 1000)
    return () => clearInterval(timer)
  }, [listening])

  const start = useCallback(() => {
    if (!Recognition || session.current) return
    setError('')
    setListening('on')
    try {
      session.current = startDictation(Recognition, {
        lang: speechLanguage(),
        onDevice: place === 'device',
        onText: (text) => heard.current(text),
        onStop: (reason) => {
          session.current = null
          setListening('off')
          if (reason) setError(explainError(reason))
        },
      })
    } catch {
      setListening('off')
      setError(explainError('failed'))
    }
  }, [Recognition, place])

  const stop = useCallback(() => {
    if (!session.current) return
    setListening('stopping')
    session.current.stop()
  }, [])

  const install = useCallback(async () => {
    if (!Recognition) return
    setDownload('running')
    const done = await installRecognition(Recognition, speechLanguage())
    setDownload(done ? 'none' : 'failed')
    if (done) setPlace('device')
  }, [Recognition])

  return { supported: Recognition !== undefined, listening, seconds, error, place, download, start, stop, install }
}
