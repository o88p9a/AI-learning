import { StepDetail, Stepper } from '../../components/diagrams/Stepper'
import { usePlayer } from '../../components/diagrams/usePlayer'
import { useDrillDown } from '../../components/drill/DrillDown'
import type { Design, Exercise } from '../types'
import { Board } from './Board'
import { partTopic } from './InsideView'

interface Props {
  exercise: Exercise
  design: Design
  broken: readonly string[]
}

/** A real request that walks over the learner's own board, part by part. */
export function WalkView({ exercise, design, broken }: Props) {
  const stops = exercise.walk.stops.filter(([part]) => design.parts.includes(part))
  const player = usePlayer(stops.map(([, title, text]) => `${title} ${text}`))
  const openTopic = useDrillDown()
  const stop = stops[player.index]
  if (!stop) return null
  const [at, title, text] = stop

  return (
    <>
      <div {...player.pauseOnOpen}>
        <Board
          exercise={exercise}
          design={design}
          selected={at}
          active={at}
          broken={broken}
          onSelect={(id) => {
            const part = exercise.parts.find((candidate) => candidate.id === id)
            if (part) openTopic(partTopic(exercise, part))
          }}
        />
      </div>
      <Stepper player={player} titles={stops.map(([, each]) => each)} />
      <StepDetail
        title={title}
        text={text}
        general={exercise.parts.find((part) => part.id === at)?.name}
      />
      <p className="note">
        The request visits the parts on your board. Add or remove one, and its way changes.
      </p>
    </>
  )
}
