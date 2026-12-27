import { CASES } from './cases'
import { useState } from 'react'
import { DrillButton } from '../../../components/drill/DrillDown'
import { connectionOrder, type Source as KbSource } from '../examples/coverage'
import { Bars, Figure, Flow, grouped, LessonLink, Slider, SortExercise, Source } from '../ui'

/* 1. Questions decide which sources matter */

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `q${from + i}`)

const TOTAL = 40
const SOURCES: readonly (KbSource & { note: string })[] = [
  { name: 'Help centre', answers: range(1, 14), note: 'Public, reviewed, and easy to export.' },
  {
    name: 'Wiki',
    answers: [...range(9, 14), ...range(15, 20)],
    note: '3,000 pages. Half of its answers are in the help centre too.',
  },
  {
    name: 'Solved tickets',
    answers: [...range(5, 12), ...range(21, 28)],
    note: 'Real questions with real answers, and full of personal data.',
  },
  {
    name: 'Shared drive',
    answers: [...range(10, 18)],
    note: 'The largest source: 60,000 files. It adds nothing that the wiki lacks.',
  },
  {
    name: 'Product database',
    answers: range(29, 33),
    note: 'Plan limits and prices. Better asked directly than copied as text.',
  },
  {
    name: 'Chat',
    answers: [...range(12, 17), 'q34'],
    note: 'Millions of messages, and one answer that is nowhere else.',
  },
]
const ORDER = connectionOrder(SOURCES)

export function CoverageFigure() {
  const [picked, setPicked] = useState<readonly string[]>([])
  const covered = new Set(
    SOURCES.filter(({ name }) => picked.includes(name)).flatMap(({ answers }) => answers),
  )
  const all = new Set(SOURCES.flatMap(({ answers }) => answers))
  return (
    <Figure
      title={`${covered.size} of ${TOTAL} test questions have an answer`}
      example={CASES.coverage}
      caption="Made-up numbers with a typical pattern: the biggest source is not the most useful one."
      drills={[
        {
          title: 'How to collect the questions',
          content: (
            <>
              <Flow
                title="40 questions in an afternoon"
                example={CASES.collect}
                steps={[
                  [
                    'Take real ones',
                    'Search logs, support tickets, chat channels. Keep the spelling mistakes.',
                  ],
                  ['Ask three people', 'New colleagues know best what is hard to find.'],
                  [
                    'Write the answer',
                    'And where you found it. If it takes you 20 minutes, note that too. Those are the questions worth solving.',
                  ],
                  [
                    'Mark the impossible',
                    'Some have no written answer anywhere. They are your first list of gaps.',
                  ],
                  ['Keep them', 'The same list becomes the test for every later change.'],
                ]}
              />
              <p>
                Let someone who knows the subject confirm the answers. A test with wrong answers
                rewards a wrong system.
              </p>
            </>
          ),
        },
        {
          title: 'The best order',
          content: (
            <>
              <p>
                Always connect the source that answers the most questions that are still open. The
                code in this section works it out.
              </p>
              <ol className="figure llm-plain-list">
                {ORDER.map(({ name, adds }) => (
                  <li key={name}>
                    <b>{name}</b> adds {adds} {adds === 1 ? 'question' : 'questions'}
                  </li>
                ))}
              </ol>
              <p>
                The shared drive is not on the list at all. Weigh the gain against the effort: one
                question may not justify reading millions of chat messages. Writing one page is
                cheaper.
              </p>
            </>
          ),
        },
      ]}
    >
      <div
        className="strip-cells kb-questions"
        role="img"
        aria-label={`${covered.size} questions covered, ${TOTAL - all.size} without any source`}
      >
        {range(1, TOTAL).map((id) => (
          <span key={id} className={covered.has(id) ? 'covered' : all.has(id) ? '' : 'nowhere'}>
            {id.slice(1)}
          </span>
        ))}
      </div>
      <ul className="cards kb-cards">
        {SOURCES.map((source) => {
          const on = picked.includes(source.name)
          const adds = source.answers.filter((id) => !covered.has(id)).length
          return (
            <li key={source.name}>
              <button
                type="button"
                className="card-row"
                aria-pressed={on}
                onClick={() =>
                  setPicked(
                    on ? picked.filter((name) => name !== source.name) : [...picked, source.name],
                  )
                }
              >
                <span className="kb-line">
                  <b>{source.name}</b>
                  <span>{on ? 'connected' : adds > 0 ? `+${adds}` : 'adds nothing'}</span>
                </span>
                <span className="llm-soft">{source.note}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p role="status">
        {covered.size === all.size
          ? `Everything that is written down is connected. ${TOTAL - all.size} questions still have no answer, because nobody wrote one.`
          : `Dashed numbers have no answer in any source. Connect a source and watch what the next one still adds.`}
      </p>
    </Figure>
  )
}

/* 2. Each kind of knowledge has its form */

const FORMS = [
  {
    id: 'pages',
    name: 'Pages to search',
    example: '“How do refunds work?”',
    short: 'Explanations and policies. Most of a knowledge base.',
    more: (
      <>
        <p>
          Use pages when there are too many to read at once and a question needs only a few of them.
        </p>
        <Flow
          title="At question time"
          example={CASES.pages}
          steps={[
            ['Search', 'Find the passages that fit the question.'],
            ['Read', 'The model gets the best few, with their sources.'],
            ['Cite', 'The answer links back to the page.'],
          ]}
        />
        <p>
          <LessonLink id="rag">How answering from documents works</LessonLink>
        </p>
      </>
    ),
  },
  {
    id: 'data',
    name: 'Data to query',
    example: '“How many orders were late in May?”',
    short: 'Numbers, prices, stock, status. Ask the database.',
    more: (
      <>
        <p>
          Text search cannot count or add up, and a copied price is wrong as soon as it changes.
          Give the model a tool that asks the live system.
        </p>
        <Flow
          title="What the knowledge base still holds"
          example={CASES.data}
          steps={[
            ['Meaning', '“late” means delivered after the promised date, without weekends.'],
            ['Tables', 'What each table and column contains, and how they join.'],
            ['Examples', 'Ten questions with a query that a person has checked.'],
            ['Tool', 'The model writes a query with this help, and a read-only account runs it.'],
          ]}
        />
        <p>
          <LessonLink id="agent-tools">How a model calls a tool</LessonLink>
        </p>
      </>
    ),
  },
  {
    id: 'rules',
    name: 'Rules in every prompt',
    example: '“Never promise a delivery date.”',
    short: 'Short, and true for every question.',
    more: (
      <>
        <p>
          A rule only works if it is always there. If it had to be found by search, it would be
          missing whenever a question sounds different.
        </p>
        <Flow
          title="Is it really a rule for every prompt?"
          example={CASES.rules}
          steps={[
            ['Does it apply to all questions?', 'If not, it is a page.'],
            [
              'Is it short?',
              'Every line costs tokens in each request and competes for attention. Aim for one screen.',
            ],
            [
              'Could code enforce it?',
              'A limit on refunds belongs in the refund tool. A prompt only asks nicely.',
            ],
          ]}
        />
      </>
    ),
  },
  {
    id: 'skills',
    name: 'Instructions for a task',
    example: '“How we write release notes”',
    short: 'Steps to follow, loaded when the task comes up.',
    more: (
      <>
        <p>
          A page answers a question. Instructions tell an agent how to do a job, often with
          templates and scripts beside them.
        </p>
        <Flow
          title="Loaded in three stages"
          example={CASES.skills}
          steps={[
            [
              'Name and description',
              'Always in the prompt. A line or two for each set of instructions.',
            ],
            ['The instructions', 'Read when the task matches the description.'],
            ['Extra files', 'Opened only when a step needs them.'],
          ]}
          caption={
            <>
              Anthropic describes this pattern as{' '}
              <Source href="https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills">
                Agent Skills
              </Source>
              .
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'links',
    name: 'Links between things',
    example: '“Which teams depend on services that Ana owns?”',
    short: 'Who owns what, what depends on what.',
    more: (
      <>
        <p>The answer is a chain of facts from several places, and no single page contains it.</p>
        <Flow
          title="Following the chain"
          example={CASES.links}
          steps={[
            ['Ana', 'Owns the services “billing” and “login”.'],
            ['Billing and login', 'Used by the shop, the app and reporting.'],
            ['Those three', 'Belong to the teams Store, Mobile and Data.'],
          ]}
        />
        <p>
          Often this already exists in a service catalogue or staff directory. Query that before you
          let a model extract links from text, which is costly and makes mistakes.{' '}
          <LessonLink id="rag-production" section="patterns">
            When a graph is worth it
          </LessonLink>
        </p>
      </>
    ),
  },
] as const

export function FormsFigure() {
  return (
    <Figure title="Five forms of knowledge" example={CASES.forms} caption="Open one to see how it reaches the model.">
      <ul className="kb-forms">
        {FORMS.map((form) => (
          <li key={form.id}>
            <DrillButton className="card-row" topic={{ title: form.name, content: form.more }}>
              <b>{form.name}</b>
              <span>{form.example}</span>
              <span className="llm-soft">{form.short}</span>
            </DrillButton>
          </li>
        ))}
      </ul>
    </Figure>
  )
}

export const FormSort = () => (
  <SortExercise
    title="Where does it belong?"
    options={[
      { id: 'pages', name: 'Search' },
      { id: 'data', name: 'Query' },
      { id: 'rules', name: 'Every prompt' },
      { id: 'skills', name: 'Task instructions' },
    ]}
    items={[
      {
        text: 'The travel policy, 12 pages',
        answer: 'pages',
        why: 'Only some questions need it, and then only one or two sections.',
      },
      {
        text: 'How many seats are left on the Team plan',
        answer: 'data',
        why: 'It changes by the minute. A copy would be wrong most of the time.',
      },
      {
        text: '“Answer in the customer’s language”',
        answer: 'rules',
        why: 'It applies to every answer and fits in one line.',
      },
      {
        text: 'The 9 steps to onboard a new supplier, with a form',
        answer: 'skills',
        why: 'An agent has to carry out all the steps in order. Search might return steps 3 and 7.',
      },
    ]}
  />
)

/* 3. Size decides the machinery */

const PAGE_TOKENS = 400
const WHOLE_LIMIT = 200_000
const INDEX_LINE = 30
const POSITIONS = [10, 30, 100, 200, 500, 1000, 3000, 10_000, 100_000, 1_000_000]

export function SizeFigure() {
  const [position, setPosition] = useState(3)
  const pages = POSITIONS[position]!
  const whole = pages * PAGE_TOKENS
  const browse = pages * INDEX_LINE + 4 * PAGE_TOKENS
  const search = 8 * 300
  const advice =
    whole <= WHOLE_LIMIT
      ? 'Put everything in the prompt. It is the simplest system, and search cannot miss a page that is always there.'
      : browse <= WHOLE_LIMIT / 4
        ? 'Too much for the prompt, but the list of titles still fits. Let the agent read the list and open pages, or set up search.'
        : 'You need a search index. Even the list of titles is too long to read for every question.'
  const rows = [
    { label: 'Everything', tokens: whole, fits: whole <= WHOLE_LIMIT },
    { label: 'List, then pages', tokens: browse, fits: browse <= WHOLE_LIMIT / 4 },
    { label: 'Search', tokens: search, fits: true },
  ]
  const top = Math.max(...rows.filter((row) => row.fits).map((row) => row.tokens))
  return (
    <Figure
      title="Tokens the model reads for one question"
      example={CASES.size}
      caption={
        <>
          Assumes {PAGE_TOKENS} tokens per page, a list entry of {INDEX_LINE} tokens, and eight
          passages of 300 tokens for search. Anthropic{' '}
          <Source href="https://www.anthropic.com/engineering/contextual-retrieval">
            suggests
          </Source>{' '}
          the whole knowledge base in the prompt below 200,000 tokens, about 500 pages.
        </>
      }
      drills={[
        {
          title: 'Everything in the prompt',
          content: (
            <>
              <Flow
                title="Why it is not as wasteful as it sounds"
                example={CASES.whole}
                steps={[
                  [
                    'Fixed part first',
                    'The complete knowledge base goes at the start of the prompt, always the same.',
                  ],
                  [
                    'The provider keeps its work',
                    <p key="c">
                      With prompt caching, the unchanged start is not processed again. It costs a
                      fraction and answers faster.{' '}
                      <LessonLink id="context-window">How caching works.</LessonLink>
                    </p>,
                  ],
                  ['The question comes last', 'Only this part is new in each request.'],
                ]}
              />
              <p>
                It stops working when content changes all the time, because each change empties the
                cache, or when readers have different permissions. Then every reader would need a
                separate prompt.
              </p>
            </>
          ),
        },
        {
          title: 'A list the agent reads',
          content: (
            <>
              <pre className="payload">{`# index.md
- refunds.md: who gets money back, by when
- limits.md: file sizes and storage per plan
- sso.md: single sign-on, Business plan only
- region.md: where data is stored`}</pre>
              <p>
                The agent reads the list, opens what looks right and follows links. Andrej Karpathy{' '}
                <Source href="https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f">
                  reports
                </Source>{' '}
                that this works well for about 100 sources and hundreds of pages, without any vector
                search.
              </p>
              <p>
                It stands or falls with the descriptions.{' '}
                <LessonLink id="kb-content" section="map">
                  Try it as the agent.
                </LessonLink>
              </p>
            </>
          ),
        },
      ]}
    >
      <Slider
        label="Size of the knowledge base"
        shown={`${grouped(pages)} pages`}
        value={position}
        min={0}
        max={POSITIONS.length - 1}
        onChange={setPosition}
      />
      <Bars
        label="Tokens per question"
        rows={rows.map((row) => ({
          label: row.label,
          size: row.fits ? row.tokens / top : 1,
          shown: row.fits ? grouped(row.tokens) : 'too big',
          off: !row.fits,
        }))}
      />
      <div className="llm-result" role="status">
        {advice}
      </div>
    </Figure>
  )
}

/* 4. The first version */

export const FirstVersion = () => (
  <Flow
    title="From nothing to a version people use"
    example={CASES.firstVersion}
    steps={[
      [
        'One group of readers',
        'For example the support team, not “the company”. You can sit next to them.',
        'Pick a group that asks the same kinds of question often, can judge the answers, and is not harmed by a wrong one. Colleagues are better first readers than customers.',
        {
          in: 'A company with many questions',
          out: 'One team that will use it',
          risk: 'you start with “everyone”, so nobody is happy',
        },
      ],
      [
        '30 questions',
        'Real ones, each with its answer and where it stands.',
        <p key="q">
          They tell you which source comes first and later prove that it works.{' '}
          <a href="#/knowledge-base/questions">Plan the sources</a>
        </p>,
        {
          in: 'Tickets, chats, conversations',
          out: 'Questions with their answers',
          cost: 'An afternoon with the team',
          risk: 'you invent the questions yourself',
        },
      ],
      [
        'One source, by hand',
        'Export it once. No connector yet.',
        'A file export takes an hour. A connector with permissions and deletions takes weeks. You will learn from the export whether the content is worth connecting.',
        {
          in: 'A file export',
          out: 'Raw pages',
        },
      ],
      [
        'Read 20 pages',
        'Look at the extracted text yourself. Fix or remove what is broken.',
        <Flow
          example={CASES.willFind}
          key="r"
          title="What you will find"
          steps={[
            ['Menus and footers', 'The same lines on every page.'],
            ['Broken tables', 'Numbers without their headings.'],
            ['Old versions', 'Two pages with different rules.'],
            ['Empty pages', 'A title, a picture and no text.'],
          ]}
        />,
        {
          in: 'Extracted text',
          out: 'A list of things to fix',
          risk: 'you skip it and blame the model later',
        },
      ],
      [
        'Search and test',
        'Index the pages and run the 30 questions.',
        <p key="s">
          Look at search first and at answers second.{' '}
          <LessonLink id="rag-production" section="diagnose">
            Find the step that failed.
          </LessonLink>
        </p>,
        {
          in: 'Pages and 30 questions',
          out: 'A score to improve',
        },
      ],
      [
        'Give it to five people',
        'Read every question they ask in the first week.',
        'Their questions will differ from your 30. Add the ones that fail to the list. Five people who use it daily teach you more than a launch.',
        {
          in: 'A version that is good enough',
          out: 'Questions you did not think of',
          risk: 'nobody reads what they asked',
        },
      ],
      [
        'Automate, then widen',
        'Now build the connector. Then add the next source.',
        <p key="w">
          Automate what you have just done by hand, because now you know the steps.{' '}
          <LessonLink id="kb-sources">Connect the sources</LessonLink>
        </p>,
      ],
    ]}
    loop={{ from: 6, to: 1, label: 'one source at a time' }}
  />
)

/* 5. Build or buy */

const PARTS: readonly {
  part: string
  own: string
  managed: string
  still: string
  more: string
}[] = [
  {
    part: 'Connectors',
    own: 'Weeks for each source',
    managed: 'Ready for common systems',
    still: 'Choosing what to connect',
    more: 'The first sync is easy. The work is in deletions, permissions, rate limits and changes to the source’s API. This is the best reason to buy. Check that the systems you need are on the list, and what happens to those that are not.',
  },
  {
    part: 'Extraction and passages',
    own: 'Open-source tools, full control',
    managed: 'Included, with fewer settings',
    still: 'Reading samples',
    more: 'Test with your ugliest documents: scanned contracts, wide tables, slides. A demo with clean PDFs shows nothing.',
  },
  {
    part: 'Index and search',
    own: 'Postgres or a search engine',
    managed: 'Included',
    still: 'Test questions',
    more: 'Easier to build yourself than it looks, and easy to replace later. Do not choose a product for this part alone.',
  },
  {
    part: 'Permissions',
    own: 'Hard to get right',
    managed: 'Some copy them, some also ask the source',
    still: 'Cleaning up what is shared too widely',
    more: 'Ask three questions. Which systems does it copy permissions from? How long until a removed person loses access? Does it cover groups inside groups?',
  },
  {
    part: 'Content',
    own: 'Yours',
    managed: 'Yours',
    still: 'All of it',
    more: 'No product knows which of your two refund rules is valid, or writes the page that nobody has written. Plan people’s time for this, whichever way you go.',
  },
]

export function BuyFigure() {
  return (
    <Figure title="Who does the work" example={CASES.buy} caption="Open a row for what to check.">
      <ul className="kb-parts">
        {PARTS.map((row) => (
          <li key={row.part}>
            <DrillButton
              className="card-row"
              topic={{ title: row.part, content: <p>{row.more}</p> }}
            >
              <b>{row.part}</b>
              <dl>
                <div>
                  <dt>Build</dt>
                  <dd>{row.own}</dd>
                </div>
                <div>
                  <dt>Buy</dt>
                  <dd>{row.managed}</dd>
                </div>
                <div>
                  <dt>Always yours</dt>
                  <dd>{row.still}</dd>
                </div>
              </dl>
            </DrillButton>
          </li>
        ))}
      </ul>
      <div className="row">
        <DrillButton topic={{ title: 'Managed services in 2026', content: <Services /> }}>
          Two managed services
        </DrillButton>
      </div>
    </Figure>
  )
}

const Services = () => (
  <>
    <div className="figure">
      <h3>Amazon Bedrock Managed Knowledge Base</h3>
      <p>
        Generally available since July 2026. It has connectors for S3, SharePoint, Confluence,
        Google Drive, OneDrive and websites. It filters by stored permissions first, then checks
        with the source system at the moment of the question.
      </p>
      <p>
        <Source href="https://aws.amazon.com/blogs/machine-learning/build-enterprise-search-for-agents-with-amazon-bedrock-managed-knowledge-base/">
          AWS announcement
        </Source>
      </p>
    </div>
    <div className="figure">
      <h3>Microsoft Foundry IQ</h3>
      <p>
        The name of Azure AI Search since November 2026. A “knowledge base” there combines several
        sources behind one search. Permissions can come along from SharePoint and Azure storage.
      </p>
      <p>
        <Source href="https://learn.microsoft.com/en-us/azure/search/whats-new">
          Microsoft’s list of changes
        </Source>
      </p>
    </div>
    <p>
      Both change quickly, so check the current documentation. Before you commit, make sure that you
      can export your pages, details and test questions.
    </p>
  </>
)
