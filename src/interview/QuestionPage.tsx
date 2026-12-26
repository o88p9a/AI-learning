import { useEffect, useId, useRef, useState } from 'react'
import { useProgress, useProgressStore } from '../components/ProgressContext'
import { learnLink } from './learn'
import { topicOf, type Question } from './list'
import { lastScore, listHref, nextQuestion, progressId, questionHref, score } from './practice'
import type { Answer, Level } from './types'
import { useDictation } from './voice/useDictation'
import { useReadAloud } from './voice/useReadAloud'

interface Props {
  question: Question
  answer: Answer
  /** Keeps “next” within one level. */
  level: Level | undefined
}

const MICROPHONE =
  'M10 2.5a2.5 2.5 0 0 0-2.5 2.5v4.5a2.5 2.5 0 0 0 5 0V5A2.5 2.5 0 0 0 10 2.5zM4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5'
const SPEAKER = 'M3 7.5v5h3l4.5 3.5V4L6 7.5zM13.5 7.2a4 4 0 0 1 0 5.6M15.8 4.8a7.3 7.3 0 0 1 0 10.4'
const STOP = 'M5.5 5.5h9v9h-9z'

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length

export function QuestionPage({ question, answer, level }: Props) {
  const topic = topicOf(question)
  const { reading, read, stop: stopReading, supported: canRead } = useReadAloud()
  const [text, setText] = useState('')
  const [compared, setCompared] = useState(false)
  const typed = useRef('')
  const dictation = useDictation((spoken) => setText([typed.current.trimEnd(), spoken].filter(Boolean).join(' ')))
  const id = useId()
  const busy = dictation.listening !== 'off'

  const startSpeaking = () => {
    // The microphone would hear the question and write it down.
    stopReading()
    typed.current = text
    dictation.start()
  }

  const compare = () => {
    dictation.stop()
    setCompared(true)
  }

  const readButton = (part: string, label: string, content: readonly string[]) =>
    canRead && (
      <button
        type="button"
        className="button quiet iv-icon-text"
        disabled={busy}
        onClick={() => (reading === part ? stopReading() : read(part, content))}
      >
        <Icon path={reading === part ? STOP : SPEAKER} />
        {reading === part ? 'Stop reading' : label}
      </button>
    )

  return (
    <article>
      <div className="hero iv-hero">
        <div className="page">
          <p className="lesson-place">
            <a href={listHref(level)}>Interview practice</a>, {topic.title.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}{' '}
            <span className={`level-tag level-${question.level.toLowerCase()}`}>{question.level}</span>
          </p>
          <h1 tabIndex={-1}>{question.question}</h1>
          <div className="row">
            {readButton('question', 'Hear the question', [question.question])}
            <span>Aim for about {topic.minutes} minutes.</span>
          </div>
        </div>
      </div>

      <div className={`page iv-work ${compared ? 'compared' : ''}`}>
        <section className="iv-answer" aria-labelledby={`${id}-answer`}>
          <h2 id={`${id}-answer`}>Your answer</h2>
          {dictation.supported ? (
            <div className="row">
              <button
                type="button"
                className={`button iv-icon-text ${busy ? 'iv-listening' : ''}`}
                disabled={dictation.listening === 'stopping'}
                onClick={busy ? dictation.stop : startSpeaking}
              >
                <Icon path={busy ? STOP : MICROPHONE} />
                {busy ? 'Stop' : text ? 'Continue aloud' : 'Answer aloud'}
              </button>
              <span role="status">
                {dictation.listening === 'on' && 'Listening. Take your time.'}
                {dictation.listening === 'stopping' && 'Writing down the last words.'}
              </span>
            </div>
          ) : (
            <p className="iv-hint">
              This browser cannot turn speech into text, so type your answer. Chrome and Safari usually can.
            </p>
          )}
          {dictation.error && (
            <p className="iv-error" role="alert">
              {dictation.error}
            </p>
          )}
          <textarea
            aria-labelledby={`${id}-answer`}
            value={text}
            readOnly={busy}
            rows={compared ? 6 : 9}
            placeholder={dictation.supported ? 'Your words appear here. You can also type.' : 'Type what you would say.'}
            onChange={(event) => setText(event.currentTarget.value)}
          />
          <p className="iv-hint iv-count">
            {countWords(text)} words{dictation.seconds > 0 && `, ${clock(dictation.seconds)} spoken`}. Your answer is
            gone when you leave this page. Only your score is saved.
          </p>
          {dictation.supported && <VoicePlace {...dictation} />}
          {!compared && (
            <button type="button" className={text ? 'button' : 'button quiet'} onClick={compare}>
              {text ? 'Compare with the model answer' : 'Show the model answer'}
            </button>
          )}
        </section>

        {compared && <SelfScore question={question} answer={answer} level={level} />}

        {compared && (
          <div className="iv-model">
            <section className="prose" aria-labelledby={`${id}-model`}>
              <h2 id={`${id}-model`}>A strong answer</h2>
              {answer.answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div>{readButton('answer', 'Hear this answer', answer.answer)}</div>
            </section>
            <section className="prose" aria-labelledby={`${id}-next`}>
              <h2 id={`${id}-next`}>What they may ask next</h2>
              <p>Answer each one before you open it.</p>
              {answer.followUps.map(({ ask, answer: reply }) => (
                <details key={ask} className="iv-follow">
                  <summary>{ask}</summary>
                  <p>{reply}</p>
                </details>
              ))}
            </section>
            <section className="prose" aria-labelledby={`${id}-mistakes`}>
              <h2 id={`${id}-mistakes`}>Common mistakes</h2>
              <ul className="iv-mistakes">
                {answer.mistakes.map((mistake) => (
                  <li key={mistake}>{mistake}</li>
                ))}
              </ul>
            </section>
            <LearnMore learn={answer.learn} />
          </div>
        )}
      </div>
    </article>
  )
}

/** Says where the voice goes, and offers to keep it on the device where the browser can do that. */
function VoicePlace({ place, download, install }: Pick<ReturnType<typeof useDictation>, 'place' | 'download' | 'install'>) {
  if (place === 'device') {
    return <p className="iv-hint">Your voice becomes text on this device and is not sent anywhere.</p>
  }
  return (
    <div className="iv-hint">
      <p>
        Your browser turns your voice into text, and may use its maker’s online service for that. This site never
        receives the recording.
      </p>
      {place === 'downloadable' && (
        <p role="status">
          {download === 'running' ? (
            'Downloading speech recognition. This can take a minute.'
          ) : (
            <button type="button" className="row-button" onClick={() => void install()}>
              Download speech recognition, so your voice stays on this device
            </button>
          )}
          {download === 'failed' && ' The download did not work.'}
        </p>
      )}
    </div>
  )
}

function SelfScore({ question, answer, level }: Props) {
  const store = useProgressStore()
  const { progress } = useProgress()
  // Fixed at the start, so “last time” does not change to this time after saving.
  const [last] = useState(() => lastScore(progress, question.id))
  const [covered, setCovered] = useState<ReadonlySet<string>>(new Set())
  const [saved, setSaved] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const points = Object.entries(answer.points)
  const next = nextQuestion(progress, level, question)

  useEffect(() => heading.current?.focus(), [])

  const toggle = (point: string) => {
    const now = new Set(covered)
    if (!now.delete(point)) now.add(point)
    setCovered(now)
  }

  return (
    <section className="figure iv-score" aria-labelledby="iv-score-title">
      <h2 id="iv-score-title" ref={heading} tabIndex={-1}>
        Which points did you make?
      </h2>
      <ul>
        {points.map(([point, says]) => (
          <li key={point}>
            <label>
              <input type="checkbox" checked={covered.has(point)} disabled={saved} onChange={() => toggle(point)} />
              <span>{says}</span>
            </label>
          </li>
        ))}
      </ul>
      <p role="status">
        {saved ? 'Saved: ' : ''}
        {covered.size} of {points.length} points{last && `. Last time you made ${last.score} of ${last.total}`}.
      </p>
      <div className="row">
        {saved ? (
          <>
            {next && (
              <a className="button" href={questionHref(next.id, level)}>
                Next question
              </a>
            )}
            <a className="button quiet" href={listHref(level)}>
              All questions
            </a>
          </>
        ) : (
          <button
            type="button"
            className="button"
            onClick={() => {
              store.recordAttempt(progressId(question.id), score(answer, covered, new Date()))
              setSaved(true)
            }}
          >
            Save my score
          </button>
        )}
      </div>
    </section>
  )
}

function LearnMore({ learn }: { learn: string }) {
  const { href, title, place } = learnLink(learn)
  return (
    <p className="iv-learn">
      Learn it properly: <a href={href}>{title}</a> ({place})
    </p>
  )
}
