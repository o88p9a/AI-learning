import { CASES } from './cases'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { useState } from 'react'
import { Bars, Check, Slider } from '../ui'

/** What the main agent has to carry when it reads itself, or sends a subagent. */
export function SubagentFigure() {
  const [files, setFiles] = useState(20)
  const alone = files * 3
  return (
    <DiagramFigure title="“Where do we validate addresses?”" example={CASES.subagent}>
      <Slider
        label={`${files} files to read, 3,000 tokens each`}
        min={1}
        max={50}
        value={files}
        onChange={setFiles}
      />
      <Bars
        max={150}
        bars={[
          { label: 'Main window, reading itself', value: alone, text: `${alone}K tokens` },
          { label: 'Main window, sending a subagent', value: 1.5, text: '1.5K tokens' },
          {
            label: 'The subagent’s own window, thrown away',
            value: alone + 4,
            text: `${alone + 4}K tokens`,
          },
        ]}
      />
      <p>
        {files < 4
          ? 'For so few files, a subagent is not worth it. Explaining the task takes as long as doing it.'
          : 'The total is slightly higher, but the main agent keeps only the answer and carries on with a clear desk.'}
      </p>
      <p className="note">
        The summary size follows Anthropic, which reports 1,000 to 2,000 tokens as typical. The rest
        are example values.
      </p>
    </DiagramFigure>
  )
}

const PARTS = [
  {
    id: 'objective',
    label: 'One clear objective',
    text: 'Find the three most common causes of chip shortages in cars, 2021 to 2023.',
    miss: 'It researches chips in general and stops when it feels finished.',
  },
  {
    id: 'scope',
    label: 'What is not its job',
    text: 'Leave out phones and policy. Two other agents cover those.',
    miss: 'Two agents do the same search, and one topic is covered by nobody.',
  },
  {
    id: 'sources',
    label: 'Where to look',
    text: 'Prefer company reports and official statistics. Use the web_search tool.',
    miss: 'It takes the first results, which are often content farms.',
  },
  {
    id: 'effort',
    label: 'How much effort',
    text: 'Use 10 to 15 searches, then stop.',
    miss: 'It does 3 searches or 60. You find out which from the bill.',
  },
  {
    id: 'format',
    label: 'What to return',
    text: 'Return at most 10 bullet points, each with a link.',
    miss: 'You get an essay, and the lead has to dig out the facts.',
  },
]

export function BriefFigure() {
  const [on, setOn] = useState<readonly string[]>(['objective'])
  const missing = PARTS.filter(({ id }) => !on.includes(id))
  return (
    <DiagramFigure title="Write the brief" example={CASES.brief}>
      <div className="agent-checks">
        {PARTS.map(({ id, label }) => (
          <Check
            key={id}
            label={label}
            checked={on.includes(id)}
            onChange={(checked) => setOn(checked ? [...on, id] : on.filter((x) => x !== id))}
          />
        ))}
      </div>
      <pre className="payload">
        {PARTS.filter(({ id }) => on.includes(id))
          .map(({ text }) => text)
          .join('\n') || 'Research chips.'}
      </pre>
      <div role="status" className={`verdict ${missing.length ? 'bad' : 'good'}`}>
        <strong>{missing.length ? 'What tends to happen' : 'Ready to send'}</strong>
        {missing.length ? (
          <ul className="plain-list">
            {missing.map(({ id, miss }) => (
              <li key={id}>{miss}</li>
            ))}
          </ul>
        ) : (
          <p>The worker has no other source of truth, so everything it needs is in here.</p>
        )}
      </div>
    </DiagramFigure>
  )
}

const TOPIC_MINUTES = 6

/** Independent topics shared between workers, on a time axis. */
export function TeamTimeline() {
  const [workers, setWorkers] = useState(3)
  const topics = 6
  const rounds = Math.ceil(topics / workers)
  const minutes = (workers === 1 ? 0 : 2) + rounds * TOPIC_MINUTES + 2
  const full = topics * TOPIC_MINUTES + 2
  const place = (start: number, length: number) => ({
    left: `${(start / full) * 100}%`,
    width: `calc(${(length / full) * 100}% - 3px)`,
  })
  const offset = workers === 1 ? 0 : 2

  return (
    <DiagramFigure title="Six topics to research" example={CASES.timeline}>
      <Slider
        label={workers === 1 ? 'One agent, no team' : `A lead with ${workers} workers`}
        min={1}
        max={6}
        value={workers}
        onChange={setWorkers}
      />
      <ul className="lanes">
        {workers > 1 && (
          <li className="actor-code">
            Lead
            <div className="track">
              <span style={place(0, 2)} />
              <span style={place(minutes - 2, 2)} />
            </div>
          </li>
        )}
        {Array.from({ length: workers }, (_, w) => (
          <li key={w} className="actor-model">
            {workers === 1 ? 'Agent' : `Worker ${w + 1}`}
            <div className="track">
              {Array.from({ length: topics }, (_, t) => t)
                .filter((t) => t % workers === w)
                .map((t) => (
                  <span
                    key={t}
                    style={place(offset + Math.floor(t / workers) * TOPIC_MINUTES, TOPIC_MINUTES)}
                  />
                ))}
              {workers === 1 && <span style={place(minutes - 2, 2)} />}
            </div>
          </li>
        ))}
      </ul>
      <p role="status">
        <strong>{minutes} minutes</strong> instead of {full} for one agent.
        {workers > 3 &&
          workers < 6 &&
          ' The last round is not full, so the extra worker saves nothing.'}
      </p>
      <Bars
        bars={[
          { label: 'A chat', value: 1, text: '1×' },
          { label: 'One agent', value: 4, text: 'about 4×' },
          { label: 'A team of agents', value: 15, text: 'about 15×' },
        ]}
      />
      <p className="note">
        The minutes are examples. The token figures are what Anthropic measured in its own products
        in 2025.
      </p>
    </DiagramFigure>
  )
}
