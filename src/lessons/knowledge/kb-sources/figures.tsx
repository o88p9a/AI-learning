import { useState, type ReactNode } from 'react'
import { DrillButton } from '../../../components/drill/DrillDown'
import { DAY, noticedAfter, rowsToWrite, type Way } from '../engine/changes'
import {
  duration,
  Figure,
  Flow,
  grouped,
  LessonLink,
  Pick,
  SortExercise,
  Source,
  Toggle,
} from '../ui'
import { CASES } from './cases'

/* Opening: one record for every source */

type Field = 'id' | 'title' | 'body' | 'readers' | 'updated' | 'url'

const FIELDS: Record<Field, { ask: string; more: ReactNode }> = {
  id: {
    ask: 'Which document is this?',
    more: (
      <p>
        The source’s own id with the name of the source in front. Never use the title or the path,
        because both change, and you would end up with two copies.
      </p>
    ),
  },
  title: {
    ask: 'What is it about?',
    more: (
      <p>
        Chats have no title, so take the first question or let a small model write one line. The
        title goes in front of every passage, which makes it worth the effort.
      </p>
    ),
  },
  body: {
    ask: 'What does it say?',
    more: (
      <p>
        Markdown, with menus, signatures and greetings removed. Keep headings and tables, because
        later steps cut the text along them.
      </p>
    ),
  },
  readers: {
    ask: 'Who may read it?',
    more: (
      <>
        <p>
          Groups, copied from the source. If a source has no permissions, write down who may see it,
          instead of assuming that everyone may.
        </p>
        <p>
          <a href="#/kb-sources/permissions">How permissions travel</a>
        </p>
      </>
    ),
  },
  updated: {
    ask: 'How old is the content?',
    more: (
      <p>
        The date of the last real change. A migration sets all dates to the same day, and then they
        say nothing. For a policy, “valid from” is better than “last edited”.
      </p>
    ),
  },
  url: {
    ask: 'Where can I check it?',
    more: (
      <p>
        A link that opens the exact place: the heading, the message or the page number. Readers
        check sources only if it takes one click.
      </p>
    ),
  },
}

const KINDS: Record<string, { raw: string; record: Record<Field, string>; hard: string }> = {
  'Wiki page': {
    raw: `<nav>Home / Billing / Policies</nav>
<h1>Refunds</h1>
<p>Return an annual plan within
30 days…</p>
<div class="comments">3 comments</div>`,
    record: {
      id: 'wiki:48213',
      title: 'Refunds',
      body: 'Return an annual plan within 30 days…',
      readers: 'everyone',
      updated: '2026-03-01',
      url: '/wiki/48213#refunds',
    },
    hard: 'Pages take their permissions from the space or folder above them. You have to work out the result yourself.',
  },
  'Support ticket': {
    raw: `#99120  status: solved
Customer (mia@…): where is our data
stored? legal is asking
Agent: Hi Mia! Frankfurt or Oregon,
you chose it when you signed up.
Customer: great thx!!`,
    record: {
      id: 'tickets:99120',
      title: 'Where customer data is stored',
      body: 'Q: Where is our data stored? A: Frankfurt or Oregon, chosen at sign-up.',
      readers: 'support',
      updated: '2026-11-18',
      url: '/tickets/99120',
    },
    hard: 'Names, addresses and sometimes passwords. Remove them before you store the text, and keep only solved tickets.',
  },
  'Chat thread': {
    raw: `Li 10:02  anyone know the max upload?
Sam 10:03  2 gigs I think
Ana 10:05  Team 2, Business 10
Li 10:05  🙏`,
    record: {
      id: 'chat:C7/1718',
      title: 'Maximum upload size',
      body: 'Q: What is the maximum upload? A (Ana): 2 GB on Team, 10 GB on Business.',
      readers: 'members of #support',
      updated: '2026-06-10',
      url: '/chat/C7/1718',
    },
    hard: 'One message means little. Take the whole thread, and treat it as a hint for a page someone should write.',
  },
  'PDF contract': {
    raw: `[page 4, two columns]
4.2 Notice    The customer may
period       cancel with 90
             days’ notice.
— 4 of 31 — CONFIDENTIAL`,
    record: {
      id: 'drive:1xF9',
      title: 'Contract with Norva Ltd',
      body: '## 4.2 Notice period\nThe customer may cancel with 90 days’ notice.',
      readers: 'legal, sales-leads',
      updated: '2025-02-14',
      url: '/drive/1xF9#page=4',
    },
    hard: 'Columns, footers and page breaks inside a sentence. And 90 days is true for Norva only, so the title must name the customer.',
  },
}

export function RecordFigure() {
  const [kind, setKind] = useState('Wiki page')
  const { raw, record, hard } = KINDS[kind]!
  return (
    <Figure
      title="Different sources, one record"
      example={CASES.record}
      caption="Open a field to see what to watch out for."
    >
      <Pick label="Source" options={Object.keys(KINDS)} value={kind} onChange={setKind} />
      <div className="kb-translate">
        <div>
          <h4>What the source sends</h4>
          <pre className="payload kb-payload">{raw}</pre>
          <p>
            <b>The hard part.</b> {hard}
          </p>
        </div>
        <div>
          <h4>What you store</h4>
          <ul className="kb-record">
            {(Object.keys(FIELDS) as Field[]).map((field) => (
              <li key={field}>
                <DrillButton
                  className="card-row"
                  topic={{
                    title: field,
                    content: (
                      <>
                        <p>
                          <b>{FIELDS[field].ask}</b>
                        </p>
                        {FIELDS[field].more}
                      </>
                    ),
                  }}
                >
                  <b>{field}</b>
                  <span>{record[field]}</span>
                </DrillButton>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Figure>
  )
}

/* 1. Which sources */

export const AuditSort = () => (
  <SortExercise
    title="Connect it, clean it first, or leave it out?"
    options={[
      { id: 'connect', name: 'Connect' },
      { id: 'clean', name: 'Clean first' },
      { id: 'out', name: 'Leave out' },
    ]}
    items={[
      {
        text: 'Help centre: 200 pages, one team owns it, reviewed every quarter',
        answer: 'connect',
        why: 'It has an owner, it is reviewed, and everyone may read it. Always a good first source.',
      },
      {
        text: 'Wiki: 3,000 pages, half of them not opened for two years',
        answer: 'clean',
        why: 'There is good content in it. Start with the spaces that have an owner and pages that were opened this year.',
      },
      {
        text: 'Private messages between employees',
        answer: 'out',
        why: 'People did not write them for others to read. That alone settles it, whatever the search quality.',
      },
      {
        text: 'Solved support tickets with customer names',
        answer: 'clean',
        why: 'The best list of real questions you have. Remove personal data, and turn repeated answers into pages.',
      },
      {
        text: 'A public forum where anyone can post answers',
        answer: 'out',
        why: 'Anyone could plant a wrong answer or instructions for your assistant. Use it to find questions, not answers.',
      },
    ]}
  />
)

export const AuditFigure = () => (
  <Flow
    title="Five questions for every source"
    example={CASES.audit}
    steps={[
      [
        'Who owns it?',
        'A person who can say what is right and who fixes mistakes.',
        'No owner means that nobody will act when the assistant quotes a wrong page. Find one or leave the source out.',
      ],
      [
        'Is it official?',
        'If two sources disagree, which one wins? Write the order down now.',
        <p key="o">
          For example: help centre, then wiki, then slides. You will need this order in the code.{' '}
          <LessonLink id="kb-content" section="conflicts">
            Use it to settle contradictions
          </LessonLink>
        </p>,
      ],
      [
        'Who can write to it?',
        'If outsiders can, do not trust its text.',
        <p key="w">
          In a study called{' '}
          <Source href="https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag">
            PoisonedRAG
          </Source>
          , five planted texts for a question were enough to get the attacker’s answer 90% of the
          time, among millions of texts.
        </p>,
      ],
      [
        'Who can read it?',
        'And can you copy that along with the text?',
        'If a source cannot tell you who may read a page, connect only the parts that every reader of the assistant may see.',
      ],
      [
        'How does it report changes?',
        'Events, a list of changes, or not at all.',
        <p key="c">
          This decides how old your copy can be. <a href="#/kb-sources/changes">Compare the ways</a>
        </p>,
      ],
    ]}
  />
)

/* 2. Noticing changes */

const KIND_NOTE = {
  edit: 'Outdated text is quoted',
  access: 'People without access can read it',
  delete: 'A deleted page is still quoted',
}

export function ChangesFigure() {
  const [ways, setWays] = useState<ReadonlySet<Way>>(new Set(['edited']))
  const flip = (way: Way) => {
    const next = new Set(ways)
    if (!next.delete(way)) next.add(way)
    setWays(next)
  }
  const missed = DAY.filter((event) => noticedAfter(event, ways) === null).length
  return (
    <Figure
      title="When does the copy catch up?"
      example={CASES.changes}
      caption="Events arrive within a minute here. The hourly run is on the hour and the full comparison at 2 at night."
      drills={[
        {
          title: 'What real products do',
          content: (
            <>
              <p>Products use all of these ways side by side, at different speeds.</p>
              <ul className="figure llm-plain-list">
                <li>
                  <Source href="https://docs.glean.com/connectors/crawling-refresh-rates">
                    Glean
                  </Source>{' '}
                  lists default times for each source: Salesforce changes every 10 minutes, Google
                  Drive groups every hour, and a full pass over Slack every 28 days when it is read
                  through the API.
                </li>
                <li>
                  <Source href="https://docs.onyx.app/admins/connectors/overview.md">Onyx</Source>{' '}
                  looks for new content every 30 minutes by default. It removes documents that no
                  longer exist in the source every 30 days by default.
                </li>
              </ul>
              <p>
                So read the setting for deletions as well as the one for updates. Thirty days is a
                long time for a page that was deleted because it was wrong. These defaults were read
                in December 2026 and may change.
              </p>
            </>
          ),
        },
        {
          title: 'How a full comparison works',
          content: (
            <Flow
              title="Compare two lists"
              example={CASES.compare}
              steps={[
                [
                  'List the source',
                  'Only ids and version numbers, without the text. That is quick even for a million documents.',
                ],
                ['List your copy', 'The same two columns.'],
                [
                  'Find the differences',
                  'Missing here: fetch it. Different version: fetch it again. Missing there: delete it.',
                ],
                [
                  'Stop if it looks wrong',
                  'If 40% of all documents seem to be deleted, the source was probably unreachable. Raise an alert instead of emptying the knowledge base.',
                ],
              ]}
            />
          ),
        },
      ]}
    >
      <div>
        <Toggle
          label="The source sends an event for each change"
          checked={ways.has('events')}
          onChange={() => flip('events')}
        />
        <Toggle
          label="Ask every hour for pages edited since the last run"
          checked={ways.has('edited')}
          onChange={() => flip('edited')}
        />
        <Toggle
          label="Compare the complete lists every night"
          checked={ways.has('full')}
          onChange={() => flip('full')}
        />
      </div>
      <ul className="kb-events">
        {DAY.map((event) => {
          const delay = noticedAfter(event, ways)
          return (
            <li key={event.id} className={delay === null ? 'never' : delay > 2 ? 'late' : 'soon'}>
              <span>{event.name}</span>
              <b>{delay === null ? 'Never' : `After ${duration(delay)}`}</b>
              {delay === null && (
                <span className="llm-soft">{KIND_NOTE[event.kind]} until someone complains.</span>
              )}
            </li>
          )
        })}
      </ul>
      <p role="status">
        {missed > 0
          ? `${missed} of ${DAY.length} changes never arrive, and no error tells you.`
          : ways.has('events')
            ? 'Fast most of the time, and the night run catches what got lost. This is the usual combination.'
            : 'Nothing is lost, but a deleted page stays visible until the night.'}
      </p>
    </Figure>
  )
}

/* 3. Permissions */

const GROUPS = { everyone: ['Ana', 'Ben', 'Chris'], finance: ['Ana', 'Ben'], leads: ['Ana'] }
const PEOPLE = ['Ana', 'Ben', 'Chris'] as const

export function WhoCanRead() {
  const [benMoved, setBenMoved] = useState(false)
  const [nested, setNested] = useState(false)
  const [inherits, setInherits] = useState(true)
  const finance = benMoved ? ['Ana'] : GROUPS.finance
  const board = nested ? finance : []
  const folder = finance
  const readers = (name: string) =>
    (inherits ? folder.includes(name) : false) ||
    GROUPS.leads.includes(name) ||
    board.includes(name)
  const why = (name: string) =>
    GROUPS.leads.includes(name)
      ? 'in the group Leads, which the page names directly'
      : readers(name)
        ? inherits && folder.includes(name)
          ? 'in Finance, which may read the folder'
          : 'in Finance, which is part of Leads'
        : name === 'Ben' && benMoved
          ? 'no longer in Finance'
          : 'not in any group with access'
  return (
    <Figure
      title="Who can read “Budget 2027”?"
      example={CASES.whoCanRead}
      caption="The page is shared with the group Leads. It lies in a folder that is shared with Finance."
    >
      <div>
        <Toggle
          label="The page takes over the permissions of its folder"
          checked={inherits}
          onChange={setInherits}
        />
        <Toggle
          label="The group Finance is a member of Leads"
          checked={nested}
          onChange={setNested}
        />
        <Toggle label="Ben moves from Finance to Sales" checked={benMoved} onChange={setBenMoved} />
      </div>
      <ul className="kb-events" role="status">
        {PEOPLE.map((name) => (
          <li key={name} className={readers(name) ? 'soon' : 'never'}>
            <span>
              {name} is {why(name)}
            </span>
            <b>{readers(name) ? 'May read' : 'May not'}</b>
          </li>
        ))}
      </ul>
      <p>
        None of these three switches changes a word of the page. A sync that only looks for edited
        text misses all of them.
      </p>
    </Figure>
  )
}

const PASSAGES = { visibleToGroup: 80_000, inFolder: 6_000 }

export function StoreGroups() {
  const [stored, setStored] = useState<'people' | 'groups'>('people')
  const [change, setChange] = useState<'person' | 'folder'>('person')
  const rows = rowsToWrite(change, stored, PASSAGES)
  return (
    <Figure
      title={`${grouped(rows)} ${rows === 1 ? 'row' : 'rows'} to update`}
      example={CASES.storeGroups}
      caption={`Finance can read ${grouped(PASSAGES.visibleToGroup)} passages. The folder holds ${grouped(PASSAGES.inFolder)}.`}
      drills={[
        {
          title: 'What happens at question time',
          content: (
            <>
              <Flow
                title="Two checks"
                example={CASES.twoChecks}
                steps={[
                  ['Who is it?', 'The person’s id from the signed-in session.'],
                  ['Which groups?', 'Looked up now, with groups inside groups worked out.'],
                  [
                    'Filter in the search',
                    <p key="f">
                      Only passages with one of these groups are considered.{' '}
                      <LessonLink id="rag-production" section="access">
                        See why it has to happen inside the search
                      </LessonLink>
                    </p>,
                  ],
                  [
                    'Ask the source again',
                    <p key="s">
                      For sensitive content, check the few passages found with the source itself.
                      This closes the gap between two syncs. Amazon’s managed service{' '}
                      <Source href="https://aws.amazon.com/blogs/machine-learning/build-enterprise-search-for-agents-with-amazon-bedrock-managed-knowledge-base/">
                        does this for every question
                      </Source>
                      .
                    </p>,
                  ],
                ]}
              />
              <p>
                The second check costs time for each question and fails when the source is down.
                Decide in advance what happens then. For salaries, showing nothing is the right
                choice.
              </p>
            </>
          ),
        },
      ]}
    >
      <Pick
        label="Stored with each passage"
        options={[
          { value: 'people', label: 'Names of people' },
          { value: 'groups', label: 'Names of groups' },
        ]}
        value={stored}
        onChange={setStored}
      />
      <Pick
        label="What happens"
        options={[
          { value: 'person', label: 'Ben leaves Finance' },
          { value: 'folder', label: 'A folder is shared differently' },
        ]}
        value={change}
        onChange={setChange}
      />
      <p role="status">
        {change === 'folder'
          ? 'A change to a folder touches every passage in it, whichever way you store it. Treat it as urgent work with its own queue, because until it is done, the old rules apply.'
          : stored === 'people'
            ? 'Every passage that Finance can read names Ben, so every one has to be rewritten. Until then, Ben can still find them.'
            : 'The passages only say “Finance”. One row changes, in the list of who belongs to which group, and it takes effect with the next question.'}
      </p>
    </Figure>
  )
}
