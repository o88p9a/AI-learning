/**
 * Turns speech into text with the browser's own speech recognition. The API is a draft: Chrome and
 * Safari have it under a prefix, and TypeScript does not describe it yet.
 */
export interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  processLocally?: boolean
  onresult: ((event: { results: RecognitionResults }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

type RecognitionResults = ArrayLike<ArrayLike<{ transcript: string }>>

type Availability = 'available' | 'downloadable' | 'downloading' | 'unavailable'
interface LocalOptions {
  langs: string[]
  processLocally: true
}

export interface RecognitionClass {
  new (): Recognition
  /** Only in browsers that can recognise speech on the device. */
  available?(options: LocalOptions): Promise<Availability>
  install?(options: LocalOptions): Promise<boolean>
}

export function findRecognition(): RecognitionClass | undefined {
  const scope = window as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition
}

/** The answers are in English. An English reader's own accent is recognised better. */
export const speechLanguage = () => (navigator.language.startsWith('en-') ? navigator.language : 'en-US')

/** Where the voice becomes text: on this device, or wherever the browser decides. */
export type Place = 'device' | 'downloadable' | 'browser'

export async function recognitionPlace(recognition: RecognitionClass, lang: string): Promise<Place> {
  try {
    const status = await recognition.available?.({ langs: [lang], processLocally: true })
    if (status === 'available') return 'device'
    if ((status === 'downloadable' || status === 'downloading') && recognition.install) return 'downloadable'
  } catch {
    // The language is not known, or the page may not ask. The browser's default still works.
  }
  return 'browser'
}

export async function installRecognition(recognition: RecognitionClass, lang: string): Promise<boolean> {
  try {
    return (await recognition.install?.({ langs: [lang], processLocally: true })) ?? false
  } catch {
    return false
  }
}

export interface DictationOptions {
  lang: string
  onDevice: boolean
  /** Everything said so far, including words the browser may still correct. */
  onText(text: string): void
  /** Called once, after the last words have arrived. */
  onStop(error?: string): void
}

/** Browsers end a session after a pause. If sessions keep ending at once, something else is wrong. */
const SHORT_MS = 400
const SHORT_SESSIONS = 4

const join = (...parts: string[]) =>
  parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ')

/** Listens until told to stop, through as many sessions as that takes. */
export function startDictation(Recognition: RecognitionClass, options: DictationOptions) {
  let earlier = ''
  let current = ''
  let wanted = true
  let error: string | undefined
  let short = 0
  let recognition: Recognition

  const listen = () => {
    const started = Date.now()
    recognition = new Recognition()
    recognition.lang = options.lang
    recognition.interimResults = true
    // Chrome on Android repeats the words of a continuous session in every new result.
    recognition.continuous = !/android/i.test(navigator.userAgent)
    if (options.onDevice) recognition.processLocally = true

    recognition.onresult = ({ results }) => {
      current = join(...Array.from(results, (result) => result[0]?.transcript ?? ''))
      options.onText(join(earlier, current))
    }
    recognition.onerror = (event) => {
      // Silence is fine, because people think before they answer.
      if (event.error === 'no-speech' || event.error === 'aborted') return
      error = event.error
      wanted = false
    }
    recognition.onend = () => {
      const heard = current !== ''
      earlier = join(earlier, current)
      current = ''
      short = heard || Date.now() - started > SHORT_MS ? 0 : short + 1
      if (wanted && short >= SHORT_SESSIONS) {
        wanted = false
        error = 'ended'
      }
      if (wanted) listen()
      else options.onStop(error)
    }
    recognition.start()
  }
  listen()

  return {
    /** Ends after the words that are still being recognised. */
    stop() {
      wanted = false
      recognition.stop()
    },
    /** Ends at once, without another call to the options. */
    cancel() {
      wanted = false
      recognition.onresult = recognition.onerror = recognition.onend = null
      recognition.abort()
    },
  }
}

export function explainError(error: string): string {
  switch (error) {
    case 'not-allowed':
      return 'The microphone is blocked for this site. Allow it in your browser’s site settings, or type your answer.'
    case 'audio-capture':
      return 'No microphone was found. Connect one, or type your answer.'
    case 'network':
      return 'The browser could not reach its speech service. Check your connection, or type your answer.'
    default:
      return 'Speech recognition does not work in this browser at the moment. Type your answer instead.'
  }
}
