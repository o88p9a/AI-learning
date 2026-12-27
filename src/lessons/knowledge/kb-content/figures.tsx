import { CASES } from './cases'
import { useState } from 'react'
import { DrillButton } from '../../../components/drill/DrillDown'
import { build, search, stripMenus, type StepId } from '../engine/build'
import { RAW } from '../engine/corpus'
import { nearCopies, similarity } from '../examples/duplicates'
import { checkPage } from '../examples/lint'
import { Bars, Figure, Flow, grouped, LessonLink, percent, Slider, Source, Toggle } from '../ui'

/* Opening: the text alone does not say which rule is valid */

const CLAIMS = [
  {
    id: 'chat',
    text: 'You have 60 days to return it, I’m pretty sure.',
    from: 'Chat, February 2026. A guess.',
  },
  {
    id: 'old',
    text: 'A refund is possible within 14 days of purchase.',
    from: 'Wiki, May 2023. Never updated.',
  },
  {
    id: 'valid',
    text: 'Return your plan within 30 days and we refund the full amount.',
    from: 'Help centre, valid since March 2026. Owned by the billing team.',
  },
  {
    id: 'copy',
    text: 'A refund is possible within 14 days of purchase.',
    from: 'Shared drive, June 2023. A copy of the wiki page.',
  },
] as const

export function TrustFigure() {
  const [picked, setPicked] = useState<string | null>(null)
  const [origin, setOrigin] = useState(false)
  return (
    <Figure
      title="How long do customers have to return a plan?"
      example={CASES.trust}
      caption="Search found all four. Pick the one you would answer with."
    >
      <ul className="cards kb-cards kb-claims">
        {CLAIMS.map((claim) => (
          <li key={claim.id}>
            <button
              type="button"
              className="card-row"
              aria-pressed={picked === claim.id}
              onClick={() => setPicked(claim.id)}
            >
              <span>{claim.text}</span>
              {origin && <span className="llm-soft">{claim.from}</span>}
            </button>
          </li>
        ))}
      </ul>
      <Toggle label="Show where each one comes from" checked={origin} onChange={setOrigin} />
      <div
        className={`llm-result kb-light ${!picked || !origin ? '' : picked === 'valid' ? 'good' : 'bad'}`}
        role="status"
      >
        {!origin
          ? 'This is all a model sees if you store only text. Two of four say 14 days, so 14 looks like a safe answer.'
          : picked === 'valid'
            ? 'Right. Source, date and owner settle it at once, for you and for a program.'
            : 'With source, date and owner, the choice is easy. The help centre is official and the newest.'}
      </div>
    </Figure>
  )
}

/* 1. What to take out */

const LEAVE_OUT = [
  {
    name: 'Drafts and ideas',
    rule: 'Page state is not “published”',
    more: 'Plans read like facts once they are in a passage. If the source has no page state, agree on a word in the title or a folder for drafts.',
  },
  {
    name: 'Archived and unread pages',
    rule: 'Archived, or not opened for two years',
    more: 'Use numbers of visits to find candidates, then ask the owner. A page about a yearly audit is opened once a year and still matters.',
  },
  {
    name: 'Pages without content',
    rule: 'Fewer than 30 words after cleaning',
    more: 'A title and a screenshot, a list of links, “to be written”. They match questions through their title and then answer nothing.',
  },
  {
    name: 'Passwords and keys',
    rule: 'A secret scanner, before anything is stored',
    more: 'People paste keys into wikis and tickets. Run a scanner on the text as it arrives. When it finds something, tell the owner to replace the key, since removing it from your copy is not enough.',
  },
  {
    name: 'Personal data',
    rule: 'Names, emails, phone numbers in tickets',
    more: 'Replace them with labels such as [customer] before you store the text. Detection tools miss some, so keep the source itself restricted as well.',
  },
  {
    name: 'Machine output',
    rule: 'Logs, exports, generated reports',
    more: 'Thousands of similar pages that fill the first places of a search. If people ask about them, give the model a query tool instead.',
  },
] as const

export const LeaveOutFigure = () => (
  <Figure
    title="Usual candidates"
    example={CASES.leaveOut}
    caption="Each has a rule that a program can check. Open one for its exceptions."
  >
    <ul className="kb-forms">
      {LEAVE_OUT.map((item) => (
        <li key={item.name}>
          <DrillButton
            className="card-row"
            topic={{
              title: item.name,
              content: (
                <>
                  <div className="llm-result">
                    <p>
                      <b>Rule:</b> {item.rule}
                    </p>
                  </div>
                  <p>{item.more}</p>
                </>
              ),
            }}
          >
            <b>{item.name}</b>
            <span className="llm-soft">{item.rule}</span>
          </DrillButton>
        </li>
      ))}
    </ul>
  </Figure>
)

const CANCEL = 'How do I cancel my plan?'
const PRICING = RAW.find(({ id }) => id === 'pricing')!

export function CleanFigure() {
  const [clean, setClean] = useState(false)
  const hits = search(build(new Set<StepId>(clean ? ['clean'] : [])), CANCEL).slice(0, 3)
  return (
    <Figure
      title={`“${CANCEL}”`}
      example={CASES.clean}
      caption="Real keyword scores over the 12 pages from the previous lessons."
    >
      <Toggle label="Remove menus and banners first" checked={clean} onChange={setClean} />
      <p className="llm-paper">
        {PRICING.text.split(/(\[Menu\].*?\[\/Menu\])/).map((part, i) => {
          const menu = part.startsWith('[Menu]')
          return (
            <span key={i} className={menu && clean ? 'cut' : undefined}>
              {part.replace(/\[\/?Menu\]/g, '')}
            </span>
          )
        })}
      </p>
      <Bars
        label="Search results"
        rows={hits.map((hit) => ({
          label: hit.entry.doc.title,
          size: hit.score / hits[0]!.score,
          shown: hit.score.toFixed(1),
        }))}
      />
      <p role="status">
        {clean
          ? `Only “${stripMenus(PRICING.text)}” is left of the pricing page, and “Cancelling” comes first.`
          : 'The pricing page wins because its menu and its cookie banner both say “cancel”.'}
      </p>
    </Figure>
  )
}

/* 2. Copies */

const TEXTS = new Map([
  ['Refund policy', RAW.find(({ id }) => id === 'refunds-old')!.text],
  ['Copy of Refund policy FINAL v2', RAW.find(({ id }) => id === 'refunds-copy')!.text],
  [
    'Backups on Team',
    'Backups run every night. You can restore any file from the last 30 days in Settings, under Backups. Restored files keep their permissions. This applies to the Team plan.',
  ],
  [
    'Backups on Business',
    'Backups run every night. You can restore any file from the last 180 days in Settings, under Backups. Restored files keep their permissions. This applies to the Business plan.',
  ],
  [
    'Get a deleted file back',
    'Lost something on Team? We keep nightly copies for a month. Choose Backups in your settings and pick the file.',
  ],
])

const PAIRS = [
  {
    a: 'Refund policy',
    b: 'Copy of Refund policy FINAL v2',
    merge: true,
    note: 'A real copy. Keep the original.',
  },
  {
    a: 'Backups on Team',
    b: 'Backups on Business',
    merge: false,
    note: 'Almost the same words, but 30 days and 180 days. Merging them would lose a fact.',
  },
  {
    a: 'Backups on Team',
    b: 'Get a deleted file back',
    merge: true,
    note: 'The same content in other words. Comparing words cannot see it.',
  },
] as const

export function DuplicateFigure() {
  const [threshold, setThreshold] = useState(50)
  const flagged = nearCopies(TEXTS, threshold / 100)
  const isFlagged = (a: string, b: string) =>
    flagged.some((pair) => (pair.a === a && pair.b === b) || (pair.a === b && pair.b === a))
  const correct = PAIRS.filter((pair) => isFlagged(pair.a, pair.b) === pair.merge).length
  return (
    <Figure
      title={`${flagged.length} ${flagged.length === 1 ? 'pair looks' : 'pairs look'} like copies`}
      example={CASES.duplicate}
      caption="The similarity is computed from the texts: shared runs of three words, divided by all runs."
      drills={[
        {
          title: 'Read the five texts',
          content: (
            <ul className="cards kb-cards">
              {[...TEXTS].map(([name, text]) => (
                <li key={name} className="card-row">
                  <b>{name}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          ),
        },
        {
          title: 'From millions of pages to a few pairs',
          content: (
            <>
              <Flow
                title="Finding copies at scale"
                example={CASES.scale}
                steps={[
                  [
                    'Exact copies',
                    'Hash the cleaned text. The same hash means the same text. This removes most of them at almost no cost.',
                  ],
                  [
                    'Short signatures',
                    'Comparing every page with every other is too slow: a million pages make 500 billion pairs. MinHash turns each page into about 100 numbers, and similar pages share many of them.',
                  ],
                  [
                    'Candidates only',
                    'Compare only pages whose signatures have a part in common. Add pairs with similar embeddings to find the same content in other words.',
                  ],
                  [
                    'Decide',
                    'Merge clear copies by rule. For the rest, ask a model whether the facts are the same, and a person where money or law is involved.',
                  ],
                ]}
              />
              <p>
                Keep a note of what was merged into what. When the original is deleted later, you
                want to know that a copy existed.
              </p>
            </>
          ),
        },
      ]}
    >
      <Slider
        label="Call it a copy from"
        shown={`${threshold}% similar`}
        value={threshold}
        min={5}
        max={95}
        step={5}
        onChange={setThreshold}
      />
      <ul className="kb-events">
        {PAIRS.map((pair) => {
          const score = similarity(TEXTS.get(pair.a)!, TEXTS.get(pair.b)!)
          const on = isFlagged(pair.a, pair.b)
          return (
            <li key={pair.a + pair.b} className={on === pair.merge ? 'soon' : 'never'}>
              <span>
                <b>{percent(score)}</b> {pair.a} / {pair.b}
              </span>
              <b>{on ? 'Merged' : 'Both kept'}</b>
              <span className="llm-soft">{pair.note}</span>
            </li>
          )
        })}
      </ul>
      <p role="status">
        {correct} of {PAIRS.length} decisions are right.{' '}
        {correct < 2
          ? 'Try to do better.'
          : 'No threshold gets all three right, because the second pair looks more alike than the third. That is why the last step is not a number.'}
      </p>
    </Figure>
  )
}

/* 3. Contradictions */

const WAYS = {
  newest: 'Keep one, retire the other',
  scope: 'Both are true, say when',
  show: 'Show both',
  drop: 'Leave one out',
} as const
type Way = keyof typeof WAYS

const CONFLICTS: readonly { a: string; b: string; way: Way; why: string }[] = [
  {
    a: 'Help centre, 2026: “within 30 days”',
    b: 'Wiki, 2023: “within 14 days”',
    way: 'newest',
    why: 'The rule changed. The official and newer page stays, and the old one gets a link to it and leaves the index.',
  },
  {
    a: '“Files can be up to 2 GB”',
    b: '“Files can be up to 10 GB”',
    way: 'scope',
    why: 'One page is about Team and the other about Business. Neither says so. Add the plan to both sentences.',
  },
  {
    a: 'Study A: customers leave because of the price',
    b: 'Study B: customers leave because of missing features',
    way: 'show',
    why: 'Nobody has settled this. The answer should present both, with their dates and methods, instead of choosing one in silence.',
  },
  {
    a: 'Help centre: “E4017 means the file is too large”',
    b: 'Forum post: “E4017 goes away if you switch off your virus scanner”',
    way: 'drop',
    why: 'One source is official and the other is a guess that could do harm. Different versions of the truth are fine, wrong ones are not.',
  },
]

export function ConflictFigure() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<Way | null>(null)
  const item = CONFLICTS[index]!
  return (
    <Figure
      title={`Contradiction ${index + 1} of ${CONFLICTS.length}`}
      example={CASES.conflict}
      drills={[
        {
          title: 'What an old page does to a model',
          content: (
            <>
              <p>
                In a <Source href="https://arxiv.org/abs/2609.31342">study from 2026</Source>,
                models that knew the right answer were given one outdated document. Many of them
                changed their answer.
              </p>
              <Figure
                title="Correct answers that became wrong"
                example={CASES.oldPage}
                caption="Two open models. The rate depends strongly on the model and the subject: 17% to 91% across all open models tested."
              >
                <Bars
                  label="Share of answers that flipped"
                  rows={[
                    { label: 'Llama', size: 0.3, shown: '30%' },
                    { label: 'Qwen', size: 0.37, shown: '37%' },
                    { label: 'Llama, told to follow the document', size: 0.66, shown: '66%' },
                    { label: 'Qwen, told to follow the document', size: 0.75, shown: '75%' },
                  ]}
                />
              </Figure>
              <p>
                “Answer only from the sources” is good advice for RAG, and it makes this worse. The
                model does as it is told, with whatever page it gets.
              </p>
              <p>
                In a small test within the study, a date alone hardly helped. A sentence that said
                until when the rule was valid helped almost every time. So write it into the text:
                “Valid since 1 March 2026. Replaces the 14-day rule.”
              </p>
            </>
          ),
        },
        {
          title: 'How to retire a page',
          content: (
            <Flow
              title="Retire, do not erase"
              example={CASES.retire}
              steps={[
                [
                  'Set an end date',
                  'valid_until: 2026-03-01. The page leaves the index with the next run.',
                ],
                [
                  'Point to the new one',
                  'Old links and bookmarks lead readers to the current page.',
                ],
                [
                  'Keep it in the archive',
                  'Someone will ask which rule applied last year. That question needs its own search, over old pages only.',
                ],
                [
                  'Add a test question',
                  'Ask for the rule and expect the new page. The old one may come back with the next import.',
                ],
              ]}
            />
          ),
        },
      ]}
    >
      <div className="llm-split">
        <p className="llm-paper">{item.a}</p>
        <p className="llm-paper">{item.b}</p>
      </div>
      <ul className="options">
        {(Object.keys(WAYS) as Way[]).map((way) => (
          <li key={way}>
            <button
              type="button"
              className={`option ${picked === null ? '' : way === item.way ? 'right' : way === picked ? 'wrong' : ''}`}
              aria-disabled={picked !== null}
              onClick={() => picked === null && setPicked(way)}
            >
              {WAYS[way]}
              {picked !== null && way === item.way && <strong>Right</strong>}
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{picked && item.why}</p>
      <div className="row">
        <button
          type="button"
          className="button"
          disabled={picked === null}
          onClick={() => {
            setIndex((index + 1) % CONFLICTS.length)
            setPicked(null)
          }}
        >
          Next contradiction
        </button>
      </div>
    </Figure>
  )
}

/* 4. Writing */

const FIXES = {
  title: 'Say in the title what the page is about',
  subject: 'Name the subject in each paragraph',
  numbers: 'Give exact numbers, without “see above”',
  dates: 'Replace “soon” with a date',
} as const
type Fix = keyof typeof FIXES

const READER_QUESTIONS = [
  'What is the maximum upload size?',
  'How large can a file be on Business?',
]

export function WriteFigure() {
  const [fixes, setFixes] = useState<ReadonlySet<Fix>>(new Set())
  const has = (fix: Fix) => fixes.has(fix)
  const flip = (fix: Fix) => {
    const next = new Set(fixes)
    if (!next.delete(fix)) next.add(fix)
    setFixes(next)
  }
  const title = has('title') ? 'Maximum upload size' : 'Info 3'
  const first = `${has('subject') ? 'A file' : 'It'} can be up to 2 GB on the Team plan. ${has('numbers') ? 'On the Business plan, the limit is 10 GB per file.' : 'Others get more, see above.'}`
  const second = `${has('subject') ? 'The upload limit' : 'This'} will ${has('dates') ? 'rise to 5 GB for Team on 1 March 2027.' : 'change soon, for all plans.'}`
  const body = `${first}\n\n${second}`
  const problems = checkPage(
    { title, body, owner: 'storage-team', audience: 'customers', reviewBy: '2027-03-01' },
    '2026-12-25',
  )
  const entries = build(
    new Set<StepId>(['clean', 'filter', 'current', 'context', 'access', 'words']),
  ).map((entry) => (entry.doc.id === 'limits' ? { ...entry, text: `${title}. ${body}` } : entry))
  return (
    <Figure
      title={title}
      example={CASES.write}
      caption="The checks are the code below. The positions come from a real search among the other help pages."
    >
      <p className="llm-paper">{body}</p>
      <div>
        {(Object.keys(FIXES) as Fix[]).map((fix) => (
          <Toggle key={fix} label={FIXES[fix]} checked={has(fix)} onChange={() => flip(fix)} />
        ))}
      </div>
      <ul className="kb-events" role="status">
        {READER_QUESTIONS.map((question) => {
          const place =
            search(entries, question).findIndex((hit) => hit.entry.doc.id === 'limits') + 1
          return (
            <li key={question} className={place === 1 ? 'soon' : 'never'}>
              <span>{question}</span>
              <b>{place === 0 ? 'Not found' : `Position ${place}`}</b>
            </li>
          )
        })}
        {problems.map(({ rule, message }, i) => (
          <li key={rule + i} className="late">
            <span>{message}</span>
          </li>
        ))}
        {problems.length === 0 && (
          <li className="soon">
            <span>All checks pass.</span>
          </li>
        )}
      </ul>
    </Figure>
  )
}

/* 5. Details */

const PRODUCTS = ['Files', 'Billing', 'Accounts', 'Admin']
const AUDIENCES = ['customers', 'support', 'partners']
const PAGES = Array.from({ length: 240 }, (_, i) => ({
  product: PRODUCTS[i % 4]!,
  audience: AUDIENCES[Math.floor(i / 4) % 3]!,
  current: (i * 7) % 5 < 3,
  labelled: (i * 11) % 5 !== 0,
}))
const TARGET = 100

type Filter = 'product' | 'audience' | 'current'

export function MetadataFigure() {
  const [filters, setFilters] = useState<ReadonlySet<Filter>>(new Set())
  const [gaps, setGaps] = useState(false)
  const flip = (filter: Filter) => {
    const next = new Set(filters)
    if (!next.delete(filter)) next.add(filter)
    setFilters(next)
  }
  const right = PAGES[TARGET]!
  const stays = PAGES.map((page) => {
    if (filters.size === 0) return true
    if (gaps && !page.labelled) return false
    return (
      (!filters.has('product') || page.product === right.product) &&
      (!filters.has('audience') || page.audience === right.audience) &&
      (!filters.has('current') || page.current)
    )
  })
  const count = stays.filter(Boolean).length
  return (
    <Figure
      title={`${count} of ${PAGES.length} pages left to search`}
      example={CASES.metadata}
      caption="A customer asks how large a file can be. The marked square is the page with the answer."
      drills={[
        {
          title: 'Which details are worth storing',
          content: (
            <>
              <p>
                A detail earns its place if a program does something with it. Otherwise nobody will
                keep it correct.
              </p>
              <ul className="cards kb-cards">
                {[
                  ['To filter', 'audience, product, language, valid_from, valid_until'],
                  ['To rank', 'type (a policy beats meeting notes), authority of the source'],
                  ['To show', 'title, link, date, owner. Readers use them to judge an answer.'],
                  ['To act', 'review_by sends a reminder. owner says to whom.'],
                  ['To be found', 'also_called: words that readers use and the page does not.'],
                ].map(([name, text]) => (
                  <li key={name} className="card-row">
                    <b>{name}</b>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          title: 'Where the details come from',
          content: (
            <Flow
              title="From certain to uncertain"
              example={CASES.details}
              steps={[
                [
                  'The source',
                  'Author, dates, folder and permissions are already there. Copy them.',
                ],
                ['Rules', 'Everything under /billing gets product: billing.'],
                [
                  'A model',
                  'Lets a small model choose from a fixed list of products and types. Never let it invent new values, or you get “billing”, “Billing” and “payments”.',
                ],
                [
                  'A person',
                  'Only for what matters and cannot be derived: who owns the page and until when it is valid.',
                ],
              ]}
              caption="Check a sample of 50 labels by hand before you filter by them."
            />
          ),
        },
      ]}
    >
      <div
        className="kb-grid"
        role="img"
        aria-label={`${count} pages remain, ${stays[TARGET] ? 'including' : 'without'} the right one`}
      >
        {stays.map((on, i) => (
          <i key={i} className={`${on ? 'on' : ''} ${i === TARGET ? 'target' : ''}`} />
        ))}
      </div>
      <div>
        <Toggle
          label="Product is “Files”"
          checked={filters.has('product')}
          onChange={() => flip('product')}
        />
        <Toggle
          label="Written for customers"
          checked={filters.has('audience')}
          onChange={() => flip('audience')}
        />
        <Toggle
          label="Valid today"
          checked={filters.has('current')}
          onChange={() => flip('current')}
        />
        <Toggle label="One page in five has no details" checked={gaps} onChange={setGaps} />
      </div>
      <p role="status">
        {!stays[TARGET]
          ? 'The right page is gone, because its details are missing. Filters are only as good as the labels. Let unlabelled pages through and rank them lower, and give their owners a list.'
          : filters.size === 3
            ? 'Far fewer pages can be confused with the right one, and search has an easy job.'
            : 'Each detail removes pages that could only be wrong.'}
      </p>
    </Figure>
  )
}

/* 6. The map */

const FOLDERS = [
  {
    good: 'billing',
    bad: 'General',
    about: 'plans, invoices, refunds',
    pages: [
      ['refunds.md', 'info-1.md'],
      ['invoices.md', 'info-2.md'],
    ],
  },
  {
    good: 'accounts',
    bad: 'Docs 2',
    about: 'sign-in, single sign-on, roles',
    pages: [
      ['single-sign-on.md', 'final.md'],
      ['roles.md', 'new.md'],
    ],
  },
  {
    good: 'storage',
    bad: 'Team stuff',
    about: 'upload limits, backups, where data is stored',
    pages: [
      ['upload-limits.md', 'page-a.md'],
      ['data-region.md', 'page-b.md'],
    ],
  },
  {
    good: 'support',
    bad: 'Misc',
    about: 'error codes, outages',
    pages: [
      ['error-codes.md', 'misc-7.md'],
      ['outages.md', 'misc-8.md'],
    ],
  },
] as const
const LIST_TOKENS = 60
const PAGE_TOKENS = 700
const RIGHT = 'data-region.md'

export function MapFigure() {
  const [good, setGood] = useState(false)
  const [open, setOpen] = useState<readonly string[]>([])
  const found = open.includes(RIGHT)
  const lists = 1 + open.filter((name) => !name.endsWith('.md')).length
  const read = open.filter((name) => name.endsWith('.md')).length
  const look = (name: string) => setOpen(open.includes(name) ? open : [...open, name])
  return (
    <Figure
      title="You are the agent: “In which region is my data stored?”"
      example={CASES.map}
      caption={`Reading a folder list costs ${LIST_TOKENS} tokens here and a page ${PAGE_TOKENS}.`}
      drills={[
        {
          title: 'Browse or search?',
          content: (
            <>
              <div className="llm-split figure">
                <div>
                  <h3>Search</h3>
                  <p>
                    Fast, the same few steps for any size. Misses a page whose words do not match.
                  </p>
                </div>
                <div>
                  <h3>Browse</h3>
                  <p>
                    Follows links and notices what is next to a page. Slower, and lost without good
                    names.
                  </p>
                </div>
              </div>
              <p>
                In <Source href="https://arxiv.org/abs/2605.05253">EnterpriseRAG-Bench</Source>,
                with about 500,000 made-up company documents, keyword search gave the most correct
                answers (69%). An agent that browsed with shell commands gave the most complete
                ones, and took up to 10 minutes for a question.
              </p>
              <p>
                You can offer both: a search tool, and a way to list and open pages. The agent
                searches first and browses around what it found.{' '}
                <LessonLink id="rag-production" section="patterns">
                  More patterns
                </LessonLink>
              </p>
            </>
          ),
        },
        {
          title: 'What a good index page contains',
          content: (
            <>
              <pre className="payload">{`# Help pages for customers
Valid for all plans unless a page says otherwise.

## storage/ : limits, backups, regions
- upload-limits.md: file sizes for each plan
- data-region.md: where data is stored,
  why a region cannot be changed

## billing/ : plans, invoices, refunds
- refunds.md: who gets money back, by when

Not here: prices (ask get_price),
contracts (ask legal)`}</pre>
              <p>
                One line per page that says which questions it answers. The last part saves the
                agent from looking for something that does not exist. Generate the list from the
                pages’ summaries, so that it never gets out of date.
              </p>
            </>
          ),
        },
      ]}
    >
      <Toggle
        label="Names and descriptions that say what is inside"
        checked={good}
        onChange={(on) => {
          setGood(on)
          setOpen([])
        }}
      />
      <ul className="kb-tree">
        {FOLDERS.map((folder) => (
          <li key={folder.good}>
            <button
              type="button"
              aria-expanded={open.includes(folder.good)}
              onClick={() => look(folder.good)}
            >
              <b>{good ? folder.good : folder.bad}/</b>
              {good && <span className="llm-soft">{folder.about}</span>}
            </button>
            {open.includes(folder.good) && (
              <ul>
                {folder.pages.map(([name, bad]) => (
                  <li key={name}>
                    <button
                      type="button"
                      className={
                        open.includes(name) ? (name === RIGHT ? 'good' : 'bad') : undefined
                      }
                      disabled={found && !open.includes(name)}
                      onClick={() => look(name)}
                    >
                      {good ? name : bad}
                      {open.includes(name) && (
                        <span className="llm-soft">
                          {name === RIGHT
                            ? 'Frankfurt or Oregon'
                            : `about ${name.replace('.md', '').replaceAll('-', ' ')}`}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <div className={`llm-result ${found ? 'good' : ''}`} role="status">
        {found ? 'Found it. ' : 'Open folders and pages until you find it. '}
        {lists} {lists === 1 ? 'list' : 'lists'} and {read} {read === 1 ? 'page' : 'pages'} read,{' '}
        {grouped(lists * LIST_TOKENS + read * PAGE_TOKENS)} tokens.
        {found && !good && ' Now switch on good names and try again.'}
      </div>
      {open.length > 0 && (
        <div className="row">
          <button type="button" className="button quiet" onClick={() => setOpen([])}>
            Start over
          </button>
        </div>
      )}
    </Figure>
  )
}
