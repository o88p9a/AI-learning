import { FlowBody } from '../FlowBody'
import type { RealCase } from './realCase'
import { usePlayer } from './usePlayer'

/** A real case as a flow of its own, for figures that have no steps to retell. */
export function CaseFlow({ example }: { example: RealCase }) {
  const player = usePlayer(example.steps.map(([title, text]) => `${title} ${text}`))
  return (
    <div className="flow">
      <FlowBody
        player={player}
        columns={example.steps.map(([title, text, code]) => [
          { id: title, label: title, detail: <p>{text}</p>, code },
        ])}
      />
    </div>
  )
}
