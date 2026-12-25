import { useState } from 'react'
import { Choice, Slider } from '../ui'

/** Every app wired to every service, or everything wired to one protocol. */
export function AdapterFigure() {
  const [apps, setApps] = useState(4)
  const [services, setServices] = useState(5)
  const [mode, setMode] = useState<'direct' | 'mcp'>('direct')
  const count = mode === 'direct' ? apps * services : apps + services
  const at = (i: number, n: number) => ((i + 0.5) * 220) / n + 10
  const left = Array.from({ length: apps }, (_, i) => at(i, apps))
  const right = Array.from({ length: services }, (_, i) => at(i, services))

  return (
    <div className="figure">
      <h3>Count the integrations</h3>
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
        role="img"
        aria-label={`${apps} apps and ${services} services need ${count} integrations`}
      >
        {mode === 'direct'
          ? left.flatMap((y1, i) =>
              right.map((y2, j) => <path key={`${i}-${j}`} className="sys-line" d={`M96 ${y1}L264 ${y2}`} />),
            )
          : [
              ...left.map((y, i) => <path key={`l${i}`} className="sys-line" d={`M96 ${y}L160 120`} />),
              ...right.map((y, i) => <path key={`r${i}`} className="sys-line" d={`M264 ${y}L200 120`} />),
            ]}
        {left.map((y, i) => (
          <g key={i} className="sys-node actor-code">
            <rect x={16} y={y - 13} width={80} height={26} rx={6} />
            <text x={56} y={y + 5} textAnchor="middle">
              App {i + 1}
            </text>
          </g>
        ))}
        {right.map((y, i) => (
          <g key={i} className="sys-node actor-world">
            <rect x={264} y={y - 13} width={88} height={26} rx={6} />
            <text x={308} y={y + 5} textAnchor="middle">
              Service {i + 1}
            </text>
          </g>
        ))}
        {mode === 'mcp' && (
          <g className="sys-node actor-data">
            <rect x={150} y={96} width={60} height={48} rx={8} />
            <text x={180} y={125} textAnchor="middle">
              MCP
            </text>
          </g>
        )}
      </svg>
      <Slider label={`${apps} AI apps`} min={1} max={7} value={apps} onChange={setApps} />
      <Slider label={`${services} services`} min={1} max={7} value={services} onChange={setServices} />
      <p role="status">
        <strong>{count} integrations</strong>:{' '}
        {mode === 'direct'
          ? `${apps} × ${services}, and each new app needs all ${services} again.`
          : `${apps} + ${services}. A new app needs one, and then every service works.`}
      </p>
    </div>
  )
}
