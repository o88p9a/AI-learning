import { useProgress } from '../../components/ProgressContext'
import { EXERCISES } from '../catalog'
import { GOALS, reachedGoals, stepHref } from '../steps'
import type { Exercise } from '../types'

const LEVELS = ['Easy', 'Medium', 'Hard'] as const satisfies readonly Exercise['level'][]

export function ExerciseList() {
  const { progress } = useProgress()

  const status = (exercise: Exercise) => {
    const reached = reachedGoals(progress, exercise).length
    if (reached === 0) return `${exercise.parts.length} parts, ${exercise.incidents.length} incidents`
    return reached === GOALS.length ? 'Done' : `${reached} of ${GOALS.length} steps done`
  }

  return (
    <div className="page exercise-index">
      <h1>Design AI systems</h1>
      <p className="exercise-lead">
        Six systems, from easy to hard. Work out the numbers, put the parts together, and see at once
        what your design costs and how fast it is. Then break it.
      </p>
      {LEVELS.map((level) => (
        <section key={level} className="level">
          <h2>{level}</h2>
          <ul>
            {EXERCISES.filter((exercise) => exercise.level === level).map((exercise) => (
              <li key={exercise.id}>
                <h3>
                  <a href={stepHref(exercise.id)}>{exercise.title}</a>
                </h3>
                <p>{exercise.summary}</p>
                <p className="note">{status(exercise)}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
