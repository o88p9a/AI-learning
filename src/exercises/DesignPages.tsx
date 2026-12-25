import { useEffect } from 'react'
import type { PageProps } from '../pages/pages'
import './exercises.css'
import { EXERCISES } from './catalog'
import { ExerciseList } from './ui/ExerciseList'
import { ExercisePage } from './ui/ExercisePage'

/** Everything under `#/design`. Loaded on demand, because the exercises carry a lot of text. */
export default function DesignPages({ section: id, step }: PageProps) {
  const exercise = EXERCISES.find((candidate) => candidate.id === id)

  useEffect(() => {
    if (!step) window.scrollTo(0, 0)
  }, [id, step])

  return exercise ? (
    <ExercisePage key={exercise.id} exercise={exercise} step={step} />
  ) : (
    <ExerciseList />
  )
}
