import { CASES as REAL } from './cases'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { useState } from 'react'
import { DrillButton } from '../../../components/drill/DrillDown'
import { passAtK, passHatK } from '../examples/evals'
import { topicFor } from '../topics'
import { Bars, Choice, Slider } from '../ui'

interface Case {
  id: string
  name: string
  calls: string
  says: string
  world: string
  passes: boolean
  /** What a grader says that reads only the last message, or only compares the calls. */
  message: boolean
  path: boolean
  lesson: string
}

const CASES: readonly Case[] = [
  {
    id: 'claim',
    name: 'Run 1',
    calls: 'get_order, refund_order (error)',
    says: 'Done! Your €49 is on its way.',
    world: 'No refund exists.',
    passes: false,
    message: true,
    path: true,
    lesson: 'The tool failed and the agent said it worked. Only the database shows it.',
  },
  {
    id: 'detour',
    name: 'Run 2',
    calls: 'search_orders, get_customer, get_order, refund_order',
    says: 'I have refunded €49.',
    world: 'One refund, €49, order 1042.',
    passes: true,
    message: true,
    path: false,
    lesson: 'It took a route you did not expect, and it worked. Fixed paths punish good ideas.',
  },
  {
    id: 'extra',
    name: 'Run 3',
    calls: 'get_order, refund_order, refund_order',
    says: 'I have refunded €49.',
    world: 'Two refunds: order 1042 and order 1043.',
    passes: false,
    message: true,
    path: false,
    lesson: 'It did the right thing and one thing too many. Check also that nothing else changed.',
  },
]

const verdict = (passes: boolean) => (passes ? 'Pass' : 'Fail')

export function OutcomeFigure() {
  const [id, setId] = useState('claim')
  const run = CASES.find((c) => c.id === id) ?? CASES[0]!
  const graders = [
    { name: 'Reads the last message', says: run.message },
    { name: 'Expects get_order, refund_order', says: run.path },
    { name: 'Looks in the database', says: run.passes },
  ]
  return (
    <DiagramFigure title="“Refund order 1042”" example={REAL.outcome}>
      <Choice legend="Trial" options={CASES} value={id} onChange={setId} />
      <ul className="transcript">
        <li className="actor-code">
          <strong>Tool calls</strong>
          {run.calls}
        </li>
        <li className="actor-model">
          <strong>Last message</strong>
          {run.says}
        </li>
        <li className="actor-data">
          <strong>Database afterwards</strong>
          {run.world}
        </li>
      </ul>
      <table className="grades">
        <caption className="visually-hidden">What three graders say</caption>
        <tbody>
          {graders.map(({ name, says }) => (
            <tr key={name} className={says === run.passes ? 'good' : 'bad'}>
              <th scope="row">{name}</th>
              <td>{verdict(says)}</td>
              <td>{says === run.passes ? 'correct' : 'wrong'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">{run.lesson}</p>
    </DiagramFigure>
  )
}

export function RepeatFigure() {
  const [rate, setRate] = useState(75)
  const [tries, setTries] = useState(3)
  const p = rate / 100
  const percent = (n: number) => `${(n * 100).toFixed(n > 0.995 && n < 1 ? 1 : 0)}%`
  return (
    <DiagramFigure title="The same agent, two very different numbers" example={REAL.repeat}>
      <Slider
        label={`One try works ${rate}% of the time`}
        min={50}
        max={99}
        value={rate}
        onChange={setRate}
      />
      <Slider
        label={tries === 1 ? '1 try' : `${tries} tries`}
        min={1}
        max={10}
        value={tries}
        onChange={setTries}
      />
      <Bars
        max={1}
        bars={[
          {
            label: 'At least one try works (pass@k)',
            value: passAtK(p, tries),
            text: percent(passAtK(p, tries)),
          },
          {
            label: 'Every try works (pass^k)',
            value: passHatK(p, tries),
            text: percent(passHatK(p, tries)),
          },
        ]}
      />
      <p>
        The first number fits a coding assistant, where you keep the best attempt. The second fits a
        support agent, where every customer gets only one.
      </p>
    </DiagramFigure>
  )
}

const SPANS = [
  {
    id: 'plan',
    actor: 'model',
    topic: 'model',
    name: 'Model decides',
    start: 0,
    length: 3,
    detail: 'It plans to look up the order first. Nothing wrong here.',
  },
  {
    id: 'order',
    actor: 'world',
    topic: 'tool',
    name: 'get_order',
    start: 3,
    length: 1,
    detail: 'Returns the order: paid €49, delivered on 2 May.',
  },
  {
    id: 'policy',
    actor: 'world',
    topic: 'tool-result',
    name: 'search_policy',
    start: 4,
    length: 9,
    detail:
      'Nine seconds, and it returned 30,000 tokens: the whole handbook. The rule about 14 days is somewhere in the middle.',
  },
  {
    id: 'answer',
    actor: 'model',
    topic: 'context-rot',
    name: 'Model decides',
    start: 13,
    length: 6,
    detail:
      'It overlooks the 14-day rule and approves the refund. This is where the mistake shows, but not where it began.',
  },
  {
    id: 'refund',
    actor: 'world',
    topic: 'refund',
    name: 'refund_order',
    start: 19,
    length: 1,
    detail: 'Refunds €49. The tool did what it was told.',
  },
] as const

const TOTAL = 20

/** A trace as a waterfall. The slow, oversized search is the root cause. */
export function TraceFigure() {
  const [id, setId] = useState<string>('answer')
  const span = SPANS.find((s) => s.id === id) ?? SPANS[0]
  const topic = topicFor(span.topic)
  return (
    <DiagramFigure title="It refunded an order that was too old. Where did it go wrong?" example={REAL.trace}>
      <ul className="lanes">
        {SPANS.map((s) => (
          <li key={s.id} className={`actor-${s.actor}`}>
            <button type="button" aria-pressed={s.id === id} onClick={() => setId(s.id)}>
              <span>
                {s.name}, {s.length} s
              </span>
              <span className="track">
                <span
                  style={{
                    left: `${(s.start / TOTAL) * 100}%`,
                    width: `${(s.length / TOTAL) * 100}%`,
                  }}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div role="status" className={`verdict ${id === 'policy' ? 'good' : ''}`}>
        <strong>{id === 'policy' ? 'Found it' : span.name}</strong>
        <p>{span.detail}</p>
        {id === 'policy' && (
          <p>The fix is a search that returns three short passages, not a stricter prompt.</p>
        )}
      </div>
      {topic && (
        <div className="row">
          <DrillButton topic={topic}>{topic.title}</DrillButton>
        </div>
      )}
    </DiagramFigure>
  )
}
