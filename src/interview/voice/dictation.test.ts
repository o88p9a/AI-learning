import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recognitionPlace, startDictation, type Recognition, type RecognitionClass } from './dictation'

/** Stands in for the browser. A test decides what is heard, and when a session ends. */
class FakeRecognition implements Recognition {
  static sessions: FakeRecognition[] = []
  lang = ''
  continuous = false
  interimResults = false
  processLocally = false
  onresult: Recognition['onresult'] = null
  onerror: Recognition['onerror'] = null
  onend: Recognition['onend'] = null
  start = vi.fn()
  stop = vi.fn()
  abort = vi.fn()

  constructor() {
    FakeRecognition.sessions.push(this)
  }
  hear(...parts: string[]) {
    this.onresult?.({ results: parts.map((transcript) => [{ transcript }]) })
  }
}

const session = () => FakeRecognition.sessions.at(-1)!

function dictate(onDevice = false) {
  const onText = vi.fn<(text: string) => void>()
  const onStop = vi.fn<(error?: string) => void>()
  return { onText, onStop, dictation: startDictation(FakeRecognition, { lang: 'en-GB', onDevice, onText, onStop }) }
}

describe('dictation', () => {
  beforeEach(() => {
    FakeRecognition.sessions = []
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('keeps listening after a pause, and keeps the earlier words', () => {
    const { onText, onStop } = dictate()
    session().hear('a token is', ' a piece of text')
    expect(onText).toHaveBeenLastCalledWith('a token is a piece of text')

    session().onend?.()
    expect(FakeRecognition.sessions).toHaveLength(2)
    expect(session().start).toHaveBeenCalled()
    session().hear('and you pay for each')
    expect(onText).toHaveBeenLastCalledWith('a token is a piece of text and you pay for each')
    expect(onStop).not.toHaveBeenCalled()
  })

  it('takes the words that arrive after stopping, then ends', () => {
    const { onText, onStop, dictation } = dictate()
    dictation.stop()
    session().hear('last words')
    expect(onText).toHaveBeenLastCalledWith('last words')
    expect(onStop).not.toHaveBeenCalled()
    session().onend?.()
    expect(onStop).toHaveBeenCalledExactlyOnceWith(undefined)
    expect(FakeRecognition.sessions).toHaveLength(1)
  })

  it('silence is no error, but a blocked microphone is', () => {
    const { onStop } = dictate()
    session().onerror?.({ error: 'no-speech' })
    vi.advanceTimersByTime(5000)
    session().onend?.()
    expect(FakeRecognition.sessions).toHaveLength(2)

    session().onerror?.({ error: 'not-allowed' })
    session().onend?.()
    expect(onStop).toHaveBeenCalledExactlyOnceWith('not-allowed')
    expect(FakeRecognition.sessions).toHaveLength(2)
  })

  it('gives up when sessions keep ending at once', () => {
    const { onStop } = dictate()
    for (let i = 0; i < 10; i++) session().onend?.()
    expect(FakeRecognition.sessions).toHaveLength(4)
    expect(onStop).toHaveBeenCalledWith('ended')
  })

  it('says nothing more after it was cancelled', () => {
    const { onText, onStop, dictation } = dictate()
    const cancelled = session()
    dictation.cancel()
    cancelled.hear('too late')
    cancelled.onend?.()
    expect(cancelled.abort).toHaveBeenCalled()
    expect(onText).not.toHaveBeenCalled()
    expect(onStop).not.toHaveBeenCalled()
    expect(FakeRecognition.sessions).toHaveLength(1)
  })

  it('keeps the voice on the device only when the browser can', async () => {
    dictate(true)
    expect(session().processLocally).toBe(true)

    const browser = (status?: 'available' | 'downloadable' | 'unavailable') =>
      Object.assign(class extends FakeRecognition {}, {
        install: () => Promise.resolve(true),
        ...(status && { available: () => Promise.resolve(status) }),
      }) as RecognitionClass
    expect(await recognitionPlace(browser('available'), 'en-GB')).toBe('device')
    expect(await recognitionPlace(browser('downloadable'), 'en-GB')).toBe('downloadable')
    expect(await recognitionPlace(browser('unavailable'), 'en-GB')).toBe('browser')
    expect(await recognitionPlace(browser(), 'en-GB')).toBe('browser')
  })
})
