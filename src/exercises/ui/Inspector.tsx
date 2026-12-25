import { DrillButton } from '../../components/drill/DrillDown'
import { Tldr } from '../../components/Tldr'
import { settingKey, toggle } from '../engine'
import type { Design, Exercise } from '../types'
import { partTopic } from './InsideView'

interface Props {
  exercise: Exercise
  design: Design
  selected: string
  onChange(design: Design): void
}

/** Explains the selected part, and changes it. */
export function Inspector({ exercise, design, selected, onChange }: Props) {
  const part = exercise.parts.find((candidate) => candidate.id === selected)
  if (!part) return null
  const placed = design.parts.includes(part.id)

  return (
    <section className="inspector" aria-label={`About: ${part.name}`}>
      <h3>{part.name}</h3>
      <Tldr example={part.example}>{part.tldr}</Tldr>
      <p>
        <strong>Trade-off</strong> {part.tradeoff}
      </p>
      <DrillButton topic={partTopic(exercise, part)}>Look inside</DrillButton>
      {placed &&
        part.settings?.map((setting) => {
          const key = settingKey(part, setting)
          return (
            <div className="choice" key={key} role="group" aria-label={setting.label}>
              <span className="choice-legend">{setting.label}</span>
              {setting.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={design.settings[key] === option.id}
                  onClick={() =>
                    onChange({ ...design, settings: { ...design.settings, [key]: option.id } })
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          )
        })}
      {part.fixed ? (
        <p className="note">Every design here needs this part.</p>
      ) : (
        <button
          type="button"
          className={`button ${placed ? 'quiet' : ''}`}
          onClick={() => onChange(toggle(design, part.id))}
        >
          {placed ? 'Remove from the design' : 'Add to the design'}
        </button>
      )}
    </section>
  )
}
