import { CASES } from './cases'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { useState } from 'react'
import { DrillMark, drillProps } from '../../../components/diagrams/SystemDiagram'
import { useDrillDown } from '../../../components/drill/DrillDown'
import { topicFor } from '../topics'
import { Choice, Slider } from '../ui'

/** Every app wired to every service, or everything wired to one protocol. */
export function AdapterFigure() {
  const open = useDrillDown()
  const [apps, setApps] = useState(4)
  const [services, setServices] = useState(5)
  const [mode, setMode] = useState<'direct' | 'mcp'>('direct')
  const count = mode === 'direct' ? apps * services : apps + services
  const at = (i: number, n: number) => ((i + 0.5) * 220) / n + 10
  const left = Array.from({ length: apps }, (_, i) => at(i, apps))
  const right = Array.from({ length: services }, (_, i) => at(i, services))

  return (
    <DiagramFigure title="Count the integrations" example={CASES.adapters}>
      <Choice
        legend="Connect"
        options={[
          { id: 'direct', name: 'One by one' },
          { id: 'mcp', name: 'Through MCP' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <svg
        className="sys adapters"
        viewBox="0 0 360 240"
        role="group"
        aria-label={`${apps} apps and ${services} services need ${count} integrations`}
      >
        {mode === 'direct'
          ? left.flatMap((y1, i) =>
              right.map((y2, j) => (
                <path key={`${i}-${j}`} className="sys-line" d={`M96 ${y1}L264 ${y2}`} />
              )),
            )
          : [
              ...left.map((y, i) => (
                <path key={`l${i}`} className="sys-line" d={`M96 ${y}L160 120`} />
              )),
              ...right.map((y, i) => (
                <path key={`r${i}`} className="sys-line" d={`M264 ${y}L200 120`} />
              )),
            ]}
        {left.map((y, i) => (
          <g
            key={i}
            className="sys-node actor-code opens"
            {...drillProps(topicFor('mcp-host'), open)}
          >
            <rect x={16} y={y - 13} width={80} height={26} rx={6} />
            <text x={56} y={y + 5} textAnchor="middle">
              App {i + 1}
            </text>
            <DrillMark x={94} y={y - 12} />
          </g>
        ))}
        {right.map((y, i) => (
          <g
            key={i}
            className="sys-node actor-world opens"
            {...drillProps(topicFor('mcp-server'), open)}
          >
            <rect x={264} y={y - 13} width={88} height={26} rx={6} />
            <text x={308} y={y + 5} textAnchor="middle">
              Service {i + 1}
            </text>
            <DrillMark x={350} y={y - 12} />
          </g>
        ))}
        {mode === 'mcp' && (
          <g className="sys-node actor-data opens" {...drillProps(topicFor('mcp-client'), open)}>
            <rect x={150} y={96} width={60} height={48} rx={8} />
            <text x={180} y={125} textAnchor="middle">
              MCP
            </text>
            <DrillMark x={208} y={98} />
          </g>
        )}
      </svg>
      <Slider label={`${apps} AI apps`} min={1} max={7} value={apps} onChange={setApps} />
      <Slider
        label={`${services} services`}
        min={1}
        max={7}
        value={services}
        onChange={setServices}
      />
      <p role="status">
        <strong>{count} integrations</strong>:{' '}
        {mode === 'direct'
          ? `${apps} × ${services}, and each new app needs all ${services} again.`
          : `${apps} + ${services}. A new app needs one, and then every service works.`}
      </p>
    </DiagramFigure>
  )
}
