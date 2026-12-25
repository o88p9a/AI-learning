import { CodeExample } from '../../components/CodeExample'
import { Video } from '../../components/Video'
import { settingKey } from '../engine'
import type { Design, Exercise } from '../types'

/** What the learner's board has that the reference lacks, and the other way round. */
function differences(exercise: Exercise, design: Design): string[] {
  const { reference } = exercise
  const found: string[] = []
  for (const part of exercise.parts) {
    const mine = design.parts.includes(part.id)
    const theirs = reference.parts.includes(part.id)
    if (mine && !theirs) found.push(`You have “${part.name}”. The reference doesn’t.`)
    if (!mine && theirs) found.push(`The reference has “${part.name}”. You don’t.`)
    if (!mine || !theirs) continue
    for (const setting of part.settings ?? []) {
      const key = settingKey(part, setting)
      const label = (id: string | undefined) =>
        setting.options.find((option) => option.id === id)?.label
      if (design.settings[key] === reference.settings[key]) continue
      found.push(
        `${part.name}, ${setting.label.toLowerCase()}: you chose “${label(design.settings[key])}”, the reference “${label(reference.settings[key])}”.`,
      )
    }
  }
  return found
}

interface Props {
  exercise: Exercise
  design: Design
  onLoad(): void
}

export function Compare({ exercise, design, onLoad }: Props) {
  const { code, video } = exercise
  const different = differences(exercise, design)
  return (
    <div className="compare">
      <details className="reference">
        <summary>Show a design that works</summary>
        <div className="reference-body">
          <p>It meets every target and survives every incident. Others can too.</p>
          <dl>
            {exercise.reasons.map((reason) => (
              <div key={reason.title}>
                <dt>{reason.title}</dt>
                <dd>{reason.text}</dd>
              </div>
            ))}
          </dl>
          <h3>Compared with your board</h3>
          {different.length === 0 ? (
            <p>You chose the same parts and settings.</p>
          ) : (
            <ul>
              {different.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          <div className="row">
            <button type="button" className="button quiet" onClick={onLoad}>
              Load it onto the board
            </button>
            <p className="note">This replaces your board.</p>
          </div>
        </div>
      </details>

      <div className="compare-code">
        <p>{code.intro}</p>
        <CodeExample title={code.file} samples={[{ language: 'TypeScript', code: code.source }]} />
      </div>

      <div className="compare-next">
        <h3>At 10 times the traffic</h3>
        <ul>
          {exercise.atTenTimes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <h3>Read more</h3>
        <ul>
          {exercise.sources.map((item) => (
            <li key={item.url}>
              <a href={item.url}>{item.title}</a>
            </li>
          ))}
        </ul>
      </div>

      {video && (
        <Video
          id={video.id}
          title={video.title}
          author={video.length ? `${video.by}, ${video.length}` : video.by}
          why={video.why}
        />
      )}
    </div>
  )
}
