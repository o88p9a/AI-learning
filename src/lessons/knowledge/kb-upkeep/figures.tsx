import { useState, type ReactNode } from 'react'
import { DrillButton, useDrillDown } from '../../../components/drill/DrillDown'
import { build, outcome, search, type Outcome, type StepId } from '../engine/build'
import { QUESTIONS } from '../engine/corpus'
import { averageStale, staleAt, writeRisk, type Origin, type Right } from '../engine/upkeep'
import { OUTCOMES, STEPS } from '../steps'
import {
  Bars,
  Figure,
  Flow,
  LessonLink,
  percent,
  Pick,
  Slider,
  SortExercise,
  Source,
  Toggle,
} from '../ui'
import { CASES } from './cases'

const ALL: readonly StepId[] = STEPS.map(({ id }) => id)
const without = (...left: StepId[]) => new Set(ALL.filter((id) => !left.includes(id)))
const answer = (steps: ReadonlySet<StepId>) => {
  const entries = build(steps)
  return QUESTIONS.map((question) => {
    const hits = search(entries, question.text)
    return {
      question,
      hits,
      result: outcome(question, hits),
      exists: entries.some((entry) => entry.doc.id === question.answer),
    }
  })
}

/* Opening: how knowledge decays */

const MONTHS = 24

export function DecayFigure() {
  const [lifetime, setLifetime] = useState(18)
  const [interval, setInterval] = useState(6)
  const [pages, setPages] = useState(600)
  const x = (month: number) => (month / MONTHS) * 600
  const y = (share: number) => 220 - share * 210
  const points = Array.from({ length: MONTHS * 10 + 1 }, (_, i) => i / 10)
  const line = (every?: number) =>
    points
      .map(
        (month, i) =>
          `${i ? 'L' : 'M'}${x(month).toFixed(1)} ${y(staleAt(month, lifetime, every)).toFixed(1)}`,
      )
      .join('')
  const average = averageStale(lifetime, interval)
  return (
    <Figure
      title={`On average, ${percent(average)} of the pages are wrong`}
      example={CASES.decay}
      caption="A simple model: each page becomes wrong at a random time, and a review corrects it. Real pages differ, which is what the section on freshness is about."
      drills={[
        {
          title: 'Where the number comes from',
          content: (
            <>
              <p>
                If a page lasts {lifetime} months on average, the chance that it is wrong after{' '}
                <i>t</i> months is 1 − e<sup>−t/{lifetime}</sup>.
              </p>
              <Figure title="Share of wrong pages since the last review" example={CASES.wrongShare}>
                <Bars
                  label="Share of wrong pages"
                  rows={[1, 3, 6, 12, 24].map((month) => ({
                    label: `${month} ${month === 1 ? 'month' : 'months'}`,
                    size: staleAt(month, lifetime),
                    shown: percent(staleAt(month, lifetime)),
                  }))}
                />
              </Figure>
              <p>
                Averaged over the {interval} months between two reviews, that makes{' '}
                {percent(average)}. To measure your own value, take 50 random pages and count how
                many are still right.
              </p>
            </>
          ),
        },
      ]}
    >
      <svg
        className="llm-plot kb-decay"
        viewBox="0 0 600 224"
        role="img"
        aria-label={`Share of wrong pages over two years. Without reviews it reaches ${percent(staleAt(MONTHS, lifetime))}. With reviews it stays below ${percent(staleAt(interval - 0.01, lifetime, interval))}.`}
      >
        <path className="axis" d="M0 0V220H600" />
        <path className="curve-b" d={line()} />
        <path className="curve" d={line(interval)} />
      </svg>
      <div className="plot-ends">
        <span>Today</span>
        <span>In two years</span>
      </div>
      <ul className="key-list">
        <li className="part-c">
          <i />
          No reviews: {percent(staleAt(MONTHS, lifetime))} wrong after two years
        </li>
        <li className="part-a">
          <i />
          With reviews
        </li>
      </ul>
      <div className="llm-split">
        <Slider
          label="A page stays right for"
          shown={`${lifetime} months on average`}
          value={lifetime}
          min={3}
          max={48}
          step={3}
          onChange={setLifetime}
        />
        <Slider
          label="Everything is reviewed every"
          shown={interval === 1 ? 'month' : `${interval} months`}
          value={interval}
          min={1}
          max={24}
          onChange={setInterval}
        />
        <Slider
          label="Size"
          shown={`${pages} pages`}
          value={pages}
          min={100}
          max={3000}
          step={100}
          onChange={setPages}
        />
      </div>
      <p role="status">
        That is {Math.ceil(pages / (interval * 4.33))} pages to review every week.{' '}
        {pages / (interval * 4.33) > 40
          ? 'Nobody will keep that up. Have fewer pages, or review only those that matter.'
          : 'Halving the number of pages halves the work, without more wrong answers.'}
      </p>
    </Figure>
  )
}

/* 1. Coverage */

const STATES: Record<string, ReadonlySet<StepId>> = {
  'As found': new Set(),
  'Text cleaned': new Set(['clean', 'filter', 'context']),
  'All steps done': new Set(ALL),
}

const action = (result: Outcome, exists: boolean): string => {
  if (result === 'right') return 'Keep as a test'
  if (!exists) return 'Write the page'
  return {
    nothing: 'Add the reader’s words',
    outdated: 'Retire the old page',
    unofficial: 'Keep drafts out',
    leaked: 'Fix the permissions',
    wrong: 'Improve or clean the text',
  }[result]
}

export function CoverageBoard() {
  const [state, setState] = useState('As found')
  const openTopic = useDrillDown()
  const rows = answer(STATES[state]!)
  const right = rows.filter(({ result }) => result === 'right').length
  return (
    <Figure
      title={`${right} of ${rows.length} questions pass`}
      example={CASES.coverage}
      caption="Computed with the small knowledge base from the first lesson. Open a question for the details."
    >
      <Pick
        label="State of the knowledge base"
        options={Object.keys(STATES)}
        value={state}
        onChange={setState}
      />
      <ul className="kb-board">
        {rows.map(({ question, hits, result, exists }) => {
          const place = hits.findIndex((hit) => hit.entry.doc.id === question.answer) + 1
          return (
            <li key={question.id}>
              <button
                type="button"
                className={result === 'right' ? 'good' : 'bad'}
                onClick={() =>
                  openTopic({
                    title: question.text,
                    content: (
                      <>
                        <Flow
                          title="Three checks, in this order"
                          example={CASES.threeChecks}
                          steps={[
                            [
                              'Is there a page?',
                              exists
                                ? 'Yes. The answer is written down.'
                                : 'No. Nothing you change in the search can help.',
                            ],
                            [
                              'Is it found?',
                              place
                                ? `Yes, at position ${place}.`
                                : exists
                                  ? 'No. The page and the question share no words.'
                                  : 'There is nothing to find.',
                            ],
                            [
                              'Is it the one that wins?',
                              <>
                                <p>{OUTCOMES[result].text}</p>
                                {hits[0] && result !== 'right' && (
                                  <p>
                                    First is “{hits[0].entry.doc.title}”: {hits[0].entry.text}
                                  </p>
                                )}
                              </>,
                            ],
                          ]}
                        />
                        <div className="llm-result">
                          <p>
                            <b>Next step:</b> {action(result, exists).toLowerCase()}.
                          </p>
                        </div>
                      </>
                    ),
                  })
                }
              >
                <b className="drillable">{question.text}</b>
                <span>{exists ? 'Page exists' : 'No page'}</span>
                <span>{place ? `Position ${place}` : 'Not found'}</span>
                <span className="kb-action">{action(result, exists)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </Figure>
  )
}

/* 2. The gate */

const LIVE = without('current')
const CANDIDATES: readonly { id: string; name: string; steps: ReadonlySet<StepId> }[] = [
  { id: 'retire', name: 'Retire old refund pages', steps: new Set(ALL) },
  {
    id: 'import',
    name: 'New import that forgets who may read',
    steps: without('current', 'access'),
  },
  {
    id: 'both',
    name: 'Retire old pages, and drop titles to save space',
    steps: without('context'),
  },
]

export function GateFigure() {
  const [id, setId] = useState('retire')
  const candidate = CANDIDATES.find((c) => c.id === id)!
  const passes = (steps: ReadonlySet<StepId>) =>
    new Set(
      answer(steps)
        .filter(({ result }) => result === 'right')
        .map(({ question }) => question.text),
    )
  const before = passes(LIVE)
  const after = passes(candidate.steps)
  const broken = [...before].filter((q) => !after.has(q))
  const fixed = [...after].filter((q) => !before.has(q))
  return (
    <Figure
      title={broken.length ? 'Stopped' : 'Published'}
      example={CASES.gateFigure}
      caption="Real results from the small knowledge base, compared question by question."
    >
      <Pick
        label="Proposed change"
        options={CANDIDATES.map(({ id: value, name }) => ({ value, label: name }))}
        value={id}
        onChange={setId}
      />
      <div className="llm-split">
        <div>
          <span className="llm-soft">Live version</span>
          <b className="big">
            {before.size} of {QUESTIONS.length}
          </b>
        </div>
        <div>
          <span className="llm-soft">New version</span>
          <b className="big">
            {after.size} of {QUESTIONS.length}
          </b>
        </div>
      </div>
      <ul className="kb-events">
        {fixed.map((q) => (
          <li key={q} className="soon">
            <span>{q}</span>
            <b>Fixed</b>
          </li>
        ))}
        {broken.map((q) => (
          <li key={q} className="never">
            <span>{q}</span>
            <b>Broken</b>
          </li>
        ))}
      </ul>
      <p role="status">
        {broken.length === 0
          ? 'One question more is answered, and none got worse.'
          : fixed.length > 0
            ? 'The total is the same, so a dashboard would show no change. One group of readers just lost its answer.'
            : 'A customer would now see an internal note. The test asks as a customer, so it notices.'}
      </p>
    </Figure>
  )
}

/* 3. Gaps */

export const GapSort = () => (
  <SortExercise
    title="Unanswered last week. What do you do?"
    options={[
      { id: 'write', name: 'Write a page' },
      { id: 'fix', name: 'Fix a page' },
      { id: 'tool', name: 'Connect a tool' },
      { id: 'no', name: 'Say no clearly' },
    ]}
    items={[
      {
        text: '40 times: “Where is my data stored?” Support knows, but no page says it.',
        answer: 'write',
        why: 'The knowledge exists in people’s heads and in old tickets. Take the answer from there and let the owner confirm it.',
      },
      {
        text: '25 times: “How do I get my money back?” There is a page called “Refunds”.',
        answer: 'fix',
        why: 'The answer is there but not found. Add the words that people use.',
      },
      {
        text: '60 times: “When does my plan renew?”',
        answer: 'tool',
        why: 'The answer is different for each customer. No page can contain it.',
      },
      {
        text: '12 times: “Should I sue my landlord?”',
        answer: 'no',
        why: 'Out of scope. A short, friendly refusal is the right answer, and it belongs in the tests.',
      },
    ]}
  />
)

export const GapLoop = () => (
  <Flow
    title="One round every week"
    example={CASES.gapLoop}
    steps={[
      [
        'Collect the misses',
        'Nothing found, a weak match, a thumbs down, a handover to a person.',
        'Log for each question: its text, the pages found, their scores, and what the reader did next. Asking the same thing again in other words is a sign too.',
        {
          in: 'Every question of the week',
          out: 'The ones that went badly',
          risk: 'you count only complaints. Most people just leave',
        },
      ],
      [
        'Group them',
        'By meaning, not by wording. Count each group.',
        'Embed the questions and group those that are close, or let a model name the topics. Remove personal data first. Twenty groups are enough to see where the problem is.',
        {
          in: 'Single questions',
          out: 'Topics with a count',
        },
      ],
      [
        'Pick the top three',
        'How often it comes up, times what a wrong answer costs.',
        'Ten questions about a legal deadline can matter more than a hundred about dark mode. Let the people who answer for the topic decide.',
        {
          in: 'Topics',
          out: 'A list short enough to finish',
          risk: 'the loudest topic wins over the most harmful one',
        },
      ],
      [
        'Get the answer',
        'From someone who knows, in five minutes.',
        'Ask one precise question: “A customer wants to change the region of a workspace. Is that possible?” That is easier to answer than “please improve the documentation”.',
        {
          in: 'One precise question',
          out: 'A few sentences from someone who knows',
          cost: 'Five minutes of an expert’s time',
        },
      ],
      [
        'Publish and test',
        'The failed questions become test questions.',
        <p key="p">
          Then they cannot break again without anyone noticing.{' '}
          <a href="#/kb-upkeep/gate">See the gate</a>
        </p>,
        {
          in: 'An answer',
          out: 'A page and a new test question',
          risk: 'it is added as a second page next to the old, wrong one',
        },
      ],
    ]}
    loop={{ from: 4, to: 0, label: 'next week' }}
  />
)

/* 4. Freshness */

const AGING: readonly { name: string; when: string; how: string; more: ReactNode }[] = [
  {
    name: 'Prices and limits',
    when: 'Any day',
    how: 'Do not copy them. Ask the system that knows.',
    more: (
      <p>
        If a page has to mention a price, generate that line from the product database at build
        time, and rebuild when the database changes.
      </p>
    ),
  },
  {
    name: 'Policies',
    when: 'On a known date',
    how: 'Store “valid from” and “valid until”.',
    more: (
      <p>
        The new version can be written in advance and goes live by itself. Tell the owner 30 days
        before a policy ends that nothing follows it.
      </p>
    ),
  },
  {
    name: 'How-to pages',
    when: 'With each release',
    how: 'Link pages to the feature they describe.',
    more: (
      <p>
        When a release changes a feature, list the pages about it in the release checklist. This
        finds outdated steps earlier than any calendar.
      </p>
    ),
  },
  {
    name: 'Explanations',
    when: 'Slowly',
    how: 'Review once a year.',
    more: (
      <p>
        Start with pages that are read often. An explanation that nobody opens can be archived
        instead of reviewed.
      </p>
    ),
  },
]

export const AgingFigure = () => (
  <Figure
    title="Four kinds of pages age differently"
    example={CASES.aging}
    caption="A single review date for everything is too late for some pages and a waste of time for others."
    drills={[
      {
        title: 'Signs that a page may be wrong',
        content: (
          <>
            <Flow
              title="From strong to weak"
              example={CASES.signs}
              steps={[
                [
                  'Someone says so',
                  'A reader or a support agent reports it. Answer them, or they will stop.',
                ],
                [
                  'It contradicts a newer page',
                  'Compare each new page with similar old ones when it comes in.',
                ],
                ['What it describes has changed', 'A release, a new contract, a reorganisation.'],
                ['Its owner has left', 'Check the owners against the staff directory every night.'],
                ['It is old', 'The weakest sign. Many old pages are right.'],
              ]}
            />
            <p>
              Support teams have a rule for this, “reuse is review”: whoever uses a page checks it,
              and fixes it or flags it. It is part of{' '}
              <Source href="https://library.serviceinnovation.org/KCS/KCS_v6/KCS_v6_Practices_Guide/030/040/010">
                Knowledge-Centered Service
              </Source>
              , and it directs the effort to the pages that matter.
            </p>
          </>
        ),
      },
    ]}
  >
    <ul className="kb-parts">
      {AGING.map((kind) => (
        <li key={kind.name}>
          <DrillButton className="card-row" topic={{ title: kind.name, content: kind.more }}>
            <b>{kind.name}</b>
            <dl>
              <div>
                <dt>Goes wrong</dt>
                <dd>{kind.when}</dd>
              </div>
              <div>
                <dt>What helps</dt>
                <dd>{kind.how}</dd>
              </div>
            </dl>
          </DrillButton>
        </li>
      ))}
    </ul>
  </Figure>
)

/* 5. Removal */

const PLACES: readonly { id: string; name: string; risk: string }[] = [
  { id: 'raw', name: 'Raw copy', risk: 'The next run of the pipeline brings the page back.' },
  { id: 'index', name: 'Passages and vectors', risk: 'The assistant still quotes it.' },
  {
    id: 'derived',
    name: 'Summaries and wiki pages made from it',
    risk: 'Its content lives on in other words, without a link to the original.',
  },
  { id: 'cache', name: 'Stored answers', risk: 'Old answers keep coming until the cache expires.' },
  {
    id: 'logs',
    name: 'Logs and test questions',
    risk: 'The text can be read by everyone with access to the logs.',
  },
  { id: 'backup', name: 'Backups', risk: 'Restoring a backup restores the page.' },
]

export function RemovalFigure() {
  const [reached, setReached] = useState<ReadonlySet<string>>(new Set(['index']))
  const left = PLACES.filter(({ id }) => !reached.has(id))
  const flip = (id: string) => {
    const next = new Set(reached)
    if (!next.delete(id)) next.add(id)
    setReached(next)
  }
  return (
    <Figure
      title={
        left.length
          ? `Deleted in the source, still in ${left.length} ${left.length === 1 ? 'place' : 'places'}`
          : 'Gone everywhere'
      }
      example={CASES.removal}
      caption="Tick the places that your deletion reaches."
      drills={[
        {
          title: 'How to make it work',
          content: (
            <>
              <Flow
                title="One id through every stage"
                example={CASES.oneId}
                steps={[
                  [
                    'Keep the source id',
                    'Every passage, summary, cached answer and log line stores the ids of the documents it came from.',
                  ],
                  [
                    'Write down the deletion',
                    'A list of deleted ids. Every import and every restore checks it, so that a deleted page cannot come back.',
                  ],
                  [
                    'Delete by id',
                    'In each store. Whatever was made from several documents is built again without this one.',
                  ],
                  [
                    'Prove it',
                    'Search for a sentence from the document, with a test user who was allowed to read it.',
                  ],
                ]}
              />
              <p>
                Backups are usually not edited. They expire after a fixed time, and the list of
                deleted ids is applied after a restore.
              </p>
            </>
          ),
        },
        {
          title: 'When a person asks for it',
          content: (
            <>
              <p>
                In the EU, people can ask you to erase their personal data, and you generally have{' '}
                <Source href="https://gdpr-info.eu/art-12-gdpr/">one month</Source> to respond. That
                includes a name in a ticket that became a passage, and a vector made from it.
              </p>
              <p>
                The easiest data to delete is data you never stored. Remove names from tickets
                before they enter the pipeline, and set an expiry date for logs. Ask your data
                protection officer about the rest.
              </p>
            </>
          ),
        },
      ]}
    >
      <div>
        {PLACES.map((place) => (
          <Toggle
            key={place.id}
            label={place.name}
            checked={reached.has(place.id)}
            onChange={() => flip(place.id)}
          />
        ))}
      </div>
      <ul className="kb-events" role="status">
        {left.map((place) => (
          <li key={place.id} className="never">
            <span>
              <b>{place.name}.</b> {place.risk}
            </span>
          </li>
        ))}
        {left.length === 0 && (
          <li className="soon">
            <span>A search for the text finds nothing, today and after the next restore.</span>
          </li>
        )}
      </ul>
    </Figure>
  )
}

/* 6. Agents that write */

export function WriteRiskFigure() {
  const [origin, setOrigin] = useState<Origin>('customers')
  const [right, setRight] = useState<Right>('direct')
  const risk = writeRisk(origin, right)
  return (
    <Figure
      title="What may the agent do?"
      example={CASES.writeRisk}
      drills={[
        {
          title: 'How little it takes',
          content: (
            <>
              <p>
                In the study{' '}
                <Source href="https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag">
                  PoisonedRAG
                </Source>
                , attackers added five texts for each question they wanted to control. In a
                collection of millions, that was enough for their answer to appear 90% of the time.
              </p>
              <Flow
                title="Why it works"
                example={CASES.whyWorks}
                steps={[
                  ['The text repeats the question', 'So search places it at the top.'],
                  ['The text states an answer', 'So the model has something to quote.'],
                  [
                    'Nothing contradicts it',
                    'If the first results all come from the attacker, the right page is not even read.',
                  ],
                ]}
              />
              <p>
                Control who can write, record the origin of each page, and rank official sources
                first.
              </p>
            </>
          ),
        },
      ]}
    >
      <Pick
        label="It learns from"
        options={[
          { value: 'reviewed', label: 'Reviewed documents' },
          { value: 'customers', label: 'Customer chats' },
          { value: 'web', label: 'The open web' },
        ]}
        value={origin}
        onChange={setOrigin}
      />
      <Pick
        label="It may"
        options={[
          { value: 'direct', label: 'Change pages directly' },
          { value: 'propose', label: 'Propose changes' },
        ]}
        value={right}
        onChange={setRight}
      />
      <div className={`llm-result ${risk.good ? 'good' : 'bad'}`} role="status">
        <p>
          <b>{risk.title}.</b> {risk.text}
        </p>
      </div>
    </Figure>
  )
}

/* 7. Launch */

const CHECKLIST: readonly {
  group: string
  items: readonly { text: string; link?: ReactNode }[]
}[] = [
  {
    group: 'Content',
    items: [
      {
        text: 'Every page has an owner who knows about it',
        link: (
          <LessonLink id="kb-content" section="metadata">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'One current page per topic, old ones retired',
        link: (
          <LessonLink id="kb-content" section="conflicts">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'I have read 20 random passages as the model gets them',
        link: (
          <LessonLink id="kb-content" section="remove">
            Details
          </LessonLink>
        ),
      },
    ],
  },
  {
    group: 'Access',
    items: [
      {
        text: 'A test user without rights finds nothing confidential',
        link: (
          <LessonLink id="kb-sources" section="permissions">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'Someone who leaves a group loses access within an agreed time',
        link: (
          <LessonLink id="kb-sources" section="permissions">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'A deleted page is gone from every store',
        link: <a href="#/kb-upkeep/removal">Details</a>,
      },
    ],
  },
  {
    group: 'Quality',
    items: [
      {
        text: 'At least 50 real test questions, some without an answer',
        link: (
          <LessonLink id="knowledge-base" section="questions">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'A change that breaks a question does not go live',
        link: <a href="#/kb-upkeep/gate">Details</a>,
      },
    ],
  },
  {
    group: 'Operation',
    items: [
      {
        text: 'An alert when a source has sent nothing for too long',
        link: (
          <LessonLink id="kb-sources" section="changes">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'I have rebuilt the index from the raw copy once, and know how long it takes',
        link: (
          <LessonLink id="kb-sources" section="stages">
            Details
          </LessonLink>
        ),
      },
      {
        text: 'A named person reads the list of gaps every week',
        link: <a href="#/kb-upkeep/gaps">Details</a>,
      },
    ],
  },
]
const ITEMS = CHECKLIST.flatMap(({ items }) => items)

export function LaunchFigure() {
  const [done, setDone] = useState<ReadonlySet<string>>(new Set())
  const flip = (text: string) => {
    const next = new Set(done)
    if (!next.delete(text)) next.add(text)
    setDone(next)
  }
  return (
    <Figure
      title={`${done.size} of ${ITEMS.length} done`}
      example={CASES.launch}
      caption="Think of a system you know. The ticks are not saved."
    >
      <div className="kb-launch">
        {CHECKLIST.map(({ group, items }) => (
          <div key={group}>
            <h4>{group}</h4>
            <ul>
              {items.map(({ text, link }) => (
                <li key={text}>
                  <Toggle label={text} checked={done.has(text)} onChange={() => flip(text)} />
                  {link}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Figure>
  )
}
