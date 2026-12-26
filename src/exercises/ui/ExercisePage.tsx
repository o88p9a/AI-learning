import { useEffect, useState, type ReactNode } from 'react'
import { useProgress, useProgressStore } from '../../components/ProgressContext'
import { Quiz, type QuizQuestion } from '../../components/Quiz'
import { Tldr } from '../../components/Tldr'
import { EXERCISES } from '../catalog'
import { view } from '../engine'
import { PAGE, progressId, reachedGoals, STEPS, stepHref, stepTitle, type Goal } from '../steps'
import type { Exercise, StepId } from '../types'
import { useDesign } from '../useDesign'
import { Compare } from './Compare'
import { Incidents } from './Incidents'
import { Sizing } from './Sizing'
import { Workbench } from './Workbench'

function Step({ id, intro, children }: { id: StepId; intro: string; children: ReactNode }) {
  return (
    <section className="exercise-step" id={id}>
      <div className="exercise-step-head">
        <h2>{stepTitle(id)}</h2>
        <p>{intro}</p>
      </div>
      {children}
    </section>
  )
}

const reviewQuestions = (exercise: Exercise): QuizQuestion[] =>
  exercise.review.map(({ step, ...question }) => ({
    ...question,
    review: { href: stepHref(exercise.id, step), title: stepTitle(step) },
  }))

const scrollToStep = (step: string) => document.getElementById(step)?.scrollIntoView()

export function ExercisePage({ exercise, step }: { exercise: Exercise; step: string | undefined }) {
  const store = useProgressStore()
  const { progress } = useProgress()
  const { design, assisted, change, loadReference, reset } = useDesign(exercise)
  const [selected, setSelected] = useState(
    () => exercise.parts.find((part) => part.settings)?.id ?? '',
  )
  const [tried, setTried] = useState<string[]>([])

  const seen = view(design)
  const results = exercise.incidents
    .filter((incident) => tried.includes(incident.id))
    .map((incident) => incident.run(seen))
  const meetsTargets = exercise.evaluate(seen).metrics.every((metric) => metric.ok)
  const survivesAll =
    results.length === exercise.incidents.length && results.every((result) => result.ok)

  const id = progressId(exercise.id)
  const reach = (goal: Goal) => store.visitSection(id, goal)

  useEffect(() => {
    if (assisted) return
    if (meetsTargets) store.visitSection(id, 'build' satisfies Goal)
    if (survivesAll) store.visitSection(id, 'break' satisfies Goal)
  }, [store, id, assisted, meetsTargets, survivesAll])

  useEffect(() => {
    if (step) scrollToStep(step)
    // A link to the step already in the address doesn't change it, but should still move there.
    const repeat = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (step && link?.href === window.location.href) scrollToStep(step)
    }
    window.addEventListener('click', repeat)
    return () => window.removeEventListener('click', repeat)
  }, [step])

  const reached = reachedGoals(progress, exercise)
  const next = EXERCISES[EXERCISES.indexOf(exercise) + 1]

  return (
    <article className="exercise">
      <div className="page">
        <a href={`#/${PAGE}`}>All design exercises</a>
        <h1>{exercise.title}</h1>
        <p className="exercise-lead">
          {exercise.level}. {exercise.summary}
        </p>
      </div>

      <nav className="exercise-steps" aria-label="Steps of this exercise">
        <ol className="page">
          {STEPS.map(({ id: stepId, title }) => {
            const done = reached.some((goal) => goal === stepId)
            return (
              <li key={stepId} className={done ? 'done' : undefined}>
                <a href={stepHref(exercise.id, stepId)}>{title}</a>
                {done && <span className="visually-hidden"> (done)</span>}
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="page">
        <Step id="brief" intro="What you are asked to build, and the numbers it has to handle.">
          <div className="brief">
            <Tldr example={exercise.example}>{exercise.tldr}</Tldr>
            <dl>
              {exercise.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Step>

        <Step id="size" intro="Rough numbers first. They tell you which part will be hard.">
          <Sizing questions={exercise.sizing} onSolved={() => reach('size')} />
        </Step>

        <Step
          id="build"
          intro="Select a part to read about it, add it or change its settings. The targets follow every change. Not every part on offer is worth having."
        >
          <Workbench
            exercise={exercise}
            design={design}
            selected={selected}
            broken={results.filter((result) => !result.ok).map((result) => result.at)}
            onChange={change}
            onSelect={setSelected}
          />
          <div className="build-end">
            <button type="button" className="button quiet" onClick={reset}>
              Clear the board
            </button>
            <p className="note">
              Prices, speeds and success rates are round examples for practice. Open a target to see
              how it is worked out, and use your own measurements for real decisions.
            </p>
          </div>
        </Step>

        <Step
          id="break"
          intro="Meeting the targets on a good day is half the job. Run what goes wrong, fix the board, and watch the results change."
        >
          <Incidents
            exercise={exercise}
            design={design}
            tried={tried}
            onTry={(ids) => setTried([...new Set([...tried, ...ids])])}
            onShow={(part) => {
              setSelected(part)
              scrollToStep('build')
            }}
          />
        </Step>

        <Step id="review" intro="The questions a colleague would ask in the design review.">
          <Quiz
            questions={reviewQuestions(exercise)}
            onFinish={(result) => store.recordAttempt(id, { at: new Date().toISOString(), ...result })}
          />
        </Step>

        <Step id="compare" intro="A design that works, the code at its centre, and what changes as you grow.">
          <Compare
            exercise={exercise}
            design={design}
            onLoad={() => {
              loadReference()
              scrollToStep('build')
            }}
          />
        </Step>

        {next && (
          <p className="exercise-next">
            <a className="button" href={stepHref(next.id)}>
              Next: {next.title}
            </a>
          </p>
        )}
      </div>
    </article>
  )
}
