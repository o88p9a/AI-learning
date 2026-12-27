import type { ReactNode } from 'react'
import { Flow, LessonLink, Source } from '../llm/ui'
import { CASES } from './cases'

interface Topic {
  title: string
  content(): ReactNode
}

/** What opens behind the boxes of the knowledge base diagrams. */
export const TOPICS: Record<string, Topic> = {
  sources: {
    title: 'Sources',
    content: () => (
      <>
        <p>
          The places where people already work: a help centre, a wiki, shared drives, tickets, chat
          and databases. They stay in charge of their content. The knowledge base only copies it.
        </p>
        <Flow
          title="Before you connect a source"
          example={CASES.sources}
          steps={[
            [
              'Find its owner',
              'Someone has to say what is official and fix what is wrong. A source without an owner stays out for now.',
            ],
            [
              'Check who can write',
              'If customers or the public can add text, treat it as untrusted. It may contain wrong facts or instructions aimed at your assistant.',
            ],
            [
              'Check who can read',
              'Can you copy the permissions along with the text? If not, connect only what everyone may see.',
            ],
            [
              'Check how it reports changes',
              'Events, a list of changes, or nothing at all. This decides how fresh your copy can be.',
            ],
          ]}
        />
        <p>
          <LessonLink id="kb-sources" section="audit">
            Sort a few sources yourself.
          </LessonLink>
        </p>
      </>
    ),
  },
  connector: {
    title: 'Connectors',
    content: () => (
      <>
        <p>
          A connector is a small program for one source. It signs in, reads what changed, and hands
          over every document in the same format, whatever the source looks like.
        </p>
        <Flow
          title="One run of a connector"
          example={CASES.connector}
          steps={[
            ['Read the bookmark', 'The position in the change list where the last run stopped.'],
            [
              'Ask for changes',
              'New, edited and deleted documents since the bookmark, a page at a time.',
            ],
            [
              'Translate',
              'Turn each one into your common record: id, title, text, permissions, dates.',
            ],
            [
              'Save both together',
              'The documents and the new bookmark go into one transaction. If the run crashes, the next one repeats the page and loses nothing.',
            ],
          ]}
          loop={{ from: 3, to: 0, label: 'every few minutes' }}
        />
        <p>
          <LessonLink id="kb-sources" section="connector">
            Follow the messages one by one.
          </LessonLink>
        </p>
      </>
    ),
  },
  raw: {
    title: 'Raw copy',
    content: () => (
      <>
        <p>
          The original, exactly as it arrived, with the time you fetched it. Nobody searches it. It
          lets you improve every later step without downloading everything again.
        </p>
        <Flow
          title="Why it pays off"
          example={CASES.raw}
          steps={[
            ['You find a bug', 'Tables in PDFs lost their columns.'],
            ['You fix the parser', 'A code change, tested on 20 files.'],
            [
              'You run it again',
              'Over the raw copy, in minutes. Without the copy, two weeks of downloads against the rate limits of six systems.',
            ],
          ]}
        />
        <p>It holds personal data too, so deletions have to reach it as well.</p>
      </>
    ),
  },
  parse: {
    title: 'Extract the text',
    content: () => (
      <>
        <p>
          Files become clean Markdown with headings, lists and tables. Menus, cookie banners, page
          numbers and signatures go.
        </p>
        <Flow
          title="One tool per kind of file"
          example={CASES.parse}
          steps={[
            [
              'Web pages',
              'Keep the main content element and drop the rest. The menu is on every page, so it would match every question.',
            ],
            [
              'Digital PDFs and Office files',
              <p key="d">
                A layout-aware parser finds columns and tables.{' '}
                <Source href="https://arxiv.org/abs/2501.17887">Docling</Source> is an open-source
                example.
              </p>,
            ],
            [
              'Scans',
              'They contain pictures of text. Use text recognition or a model that can read images, and check the numbers.',
            ],
            [
              'Chats and tickets',
              'Join the messages of one conversation. A single message like “yes, that worked” says nothing.',
            ],
          ]}
        />
        <p>
          <LessonLink id="rag-chunking" section="extract">
            See what happens to a table.
          </LessonLink>
        </p>
      </>
    ),
  },
  curate: {
    title: 'Curate',
    content: () => (
      <>
        <p>
          The step that turns a pile of files into a knowledge base. Rules do most of the work, and
          people decide the rest.
        </p>
        <Flow
          title="Inside curation"
          example={CASES.curate}
          steps={[
            ['Leave out', 'Drafts, archived pages, chatter and secrets.'],
            [
              'Merge copies',
              'Compare texts, and keep one page for each group of near copies.',
              <p key="m">
                <LessonLink id="kb-content" section="duplicates">
                  Set the threshold yourself.
                </LessonLink>
              </p>,
            ],
            [
              'Settle contradictions',
              'One current version per topic. The others stay in the archive, with a link to the page that replaced them.',
              <p key="c">
                <LessonLink id="kb-content" section="conflicts">
                  Decide a few cases.
                </LessonLink>
              </p>,
            ],
            [
              'Add details',
              'Product, audience, owner, dates, and other names for the same thing.',
              <p key="a">
                <LessonLink id="kb-content" section="metadata">
                  See what each detail does.
                </LessonLink>
              </p>,
            ],
          ]}
        />
      </>
    ),
  },
  owner: {
    title: 'Page owners',
    content: () => (
      <>
        <p>
          Every page names one person or team that answers for it. They get a message when a check
          fails, when the review date comes, or when readers report a wrong answer.
        </p>
        <Flow
          title="A report reaches the right person"
          example={CASES.owner}
          steps={[
            [
              'A reader clicks “wrong”',
              'The report stores the question, the answer and the pages used.',
            ],
            ['Find the page', 'The page used most in the answer names its owner.'],
            [
              'Fix the source',
              'In the wiki or help centre, never in the copy. The next sync would overwrite it.',
            ],
            ['Add a test question', 'So that the same mistake is noticed before readers see it.'],
          ]}
        />
        <p>
          Software can find a page that looks old. Only someone who knows the subject can say
          whether it is wrong.
        </p>
      </>
    ),
  },
  pages: {
    title: 'Curated pages',
    content: () => (
      <>
        <p>
          The knowledge base itself: one current page per topic, in a common format, with its owner,
          audience, dates and a link to the original.
        </p>
        <Flow
          title="Three ways it is used"
          example={CASES.pages}
          steps={[
            ['Search', 'Cut into passages and indexed, for questions that can come from anywhere.'],
            [
              'Browse',
              'An agent reads the index page and opens what it needs, like a person in a wiki.',
            ],
            [
              'Always present',
              'A handful of rules go into every prompt, because they apply to every question.',
            ],
          ]}
        />
        <p>
          Keep the pages in files or a normal database. The search index is made from them and can
          be thrown away and rebuilt at any time.
        </p>
      </>
    ),
  },
  index: {
    title: 'Search index',
    content: () => (
      <>
        <p>
          Passages of the pages, prepared for fast search by words and by meaning, with the
          permissions of the page they came from.
        </p>
        <Flow
          title="From page to index"
          example={CASES.index}
          steps={[
            [
              'Cut into passages',
              <p key="1">
                At headings first.{' '}
                <LessonLink id="rag-chunking" section="split">
                  Try different sizes.
                </LessonLink>
              </p>,
            ],
            [
              'Add the surroundings',
              <p key="2">
                Title and heading go in front of each passage.{' '}
                <LessonLink id="rag-chunking" section="context">
                  See why.
                </LessonLink>
              </p>,
            ],
            [
              'Embed',
              <p key="3">
                A model turns each passage into numbers that stand for its meaning.{' '}
                <LessonLink id="embeddings">How that works.</LessonLink>
              </p>,
            ],
            [
              'Store',
              <p key="4">
                Text, numbers, word index and permissions in one row.{' '}
                <LessonLink id="rag-indexes">How the search stays fast.</LessonLink>
              </p>,
            ],
          ]}
        />
      </>
    ),
  },
  searchtool: {
    title: 'Search tool',
    content: () => (
      <>
        <p>
          The only door to the knowledge base. Every assistant, agent and search page uses the same
          one, so permissions and logging are built once.
        </p>
        <Flow
          title="What it does with a question"
          example={CASES.searchtool}
          steps={[
            [
              'Who is asking?',
              'Taken from the signed-in session, never from the text of the question.',
            ],
            [
              'Search',
              <p key="s">
                By words and by meaning, only in pages this person may read.{' '}
                <LessonLink id="rag-search">Compare both.</LessonLink>
              </p>,
            ],
            [
              'Return passages',
              'With title, link, date and owner, so that the answer can cite them.',
            ],
            [
              'Write a log line',
              'Question, pages found, scores. This is where you will find the gaps.',
            ],
          ]}
        />
        <p>
          Offered through MCP, any agent can use it.{' '}
          <LessonLink id="agent-mcp">How MCP connects tools.</LessonLink>
        </p>
      </>
    ),
  },
  assistant: {
    title: 'Assistant',
    content: () => (
      <>
        <p>
          A model that answers from the passages it gets and names its sources. If nothing fits, it
          says so.
        </p>
        <Flow
          title="From question to answer"
          example={CASES.assistant}
          steps={[
            ['Question', 'Rewritten so that it makes sense alone.'],
            ['Search tool', 'Once for simple questions, several times for hard ones.'],
            ['Prompt', 'Rules, passages with their sources, then the question.'],
            ['Answer', 'With a link for each claim, or an honest “I don’t know”.'],
          ]}
        />
        <p>
          <LessonLink id="rag-answers">How to keep an answer to its sources.</LessonLink>
        </p>
      </>
    ),
  },
  gaps: {
    title: 'Gap list',
    content: () => (
      <>
        <p>
          Questions the assistant could not answer, grouped by topic and sorted by how often they
          come up. It tells you what to write next.
        </p>
        <Flow
          title="From a miss to a page"
          example={CASES.gaps}
          steps={[
            ['Collect', 'No passage found, a low score, a thumbs down, or a handover to a person.'],
            ['Group', 'Forty ways to ask about data regions are one gap.'],
            ['Assign', 'Someone who knows the answer writes it down once.'],
            ['Check', 'The questions that failed become test questions.'],
          ]}
          loop={{ from: 3, to: 0, label: 'every week' }}
        />
        <p>
          <LessonLink id="kb-upkeep" section="gaps">
            Decide what to do with real gaps.
          </LessonLink>
        </p>
      </>
    ),
  },
  passages: {
    title: 'Cut and embed',
    content: () => (
      <>
        <p>
          Pages become passages, and passages become vectors. Vectors cost money to make, so store a
          fingerprint of the text and the model name, and skip whatever has not changed.
        </p>
        <Flow
          title="Skip what is unchanged"
          example={CASES.passages}
          steps={[
            ['Fingerprint', 'Hash the passage text together with the name of the embedding model.'],
            ['Compare', 'Same fingerprint as last time? Keep the stored vector.'],
            ['Embed the rest', 'After a normal edit, that is one or two passages of a page.'],
          ]}
        />
        <p>
          <LessonLink id="rag-chunking" section="sync">
            See which passages are embedded again.
          </LessonLink>
        </p>
      </>
    ),
  },
  access: {
    title: 'Permissions',
    content: () => (
      <>
        <p>
          Who may read each page, copied from the source. They change without any change to the
          text, so they need their own sync.
        </p>
        <Flow
          title="Two lists to keep up to date"
          example={CASES.access}
          steps={[
            [
              'Page to groups',
              '“Salary bands” may be read by HR. Changes when someone shares a page or moves it to another folder.',
            ],
            [
              'Group to people',
              '“HR” contains Ana and Li. Changes when someone joins, moves or leaves.',
            ],
            [
              'Join them late',
              'Store group names on the passages and look up the person’s groups when they ask. Then a new colleague needs no change to any passage.',
            ],
          ]}
        />
        <p>
          <LessonLink id="kb-sources" section="permissions">
            Work out who can read a page.
          </LessonLink>
        </p>
      </>
    ),
  },
  change: {
    title: 'A page changed',
    content: () => (
      <>
        <p>
          An edit in a source, a new version of your parser, or a new embedding model. All of them
          can change answers, so all of them go through the same checks.
        </p>
        <Flow
          title="Small and large changes"
          example={CASES.change}
          steps={[
            ['One page', 'Automatic checks, then live within minutes.'],
            [
              'A new source',
              'Automatic checks, the test questions, and a person who reads a sample.',
            ],
            [
              'New parser or model',
              'A complete second index, compared with the live one before the switch.',
            ],
          ]}
        />
      </>
    ),
  },
  checks: {
    title: 'Page checks',
    content: () => (
      <>
        <p>
          Rules that need no model and run in milliseconds: an owner, an audience, a review date, no
          passwords, no dead links, no “see above”.
        </p>
        <Flow
          title="What happens to a problem"
          example={CASES.checks}
          steps={[
            ['Block', 'A secret, personal data, or a missing audience. The page does not go live.'],
            ['Warn', 'A vague date or a long section. It goes live, and the owner gets a note.'],
            [
              'Count',
              'How many pages break each rule. If most of them do, fix the template instead of the pages.',
            ],
          ]}
        />
        <p>
          <LessonLink id="kb-content" section="write">
            Fix a page until the checks pass.
          </LessonLink>
        </p>
      </>
    ),
  },
  candidate: {
    title: 'New version beside the old one',
    content: () => (
      <>
        <p>
          The new index is built next to the live one. Readers keep using the old one, so a failed
          or slow build bothers nobody.
        </p>
        <Flow
          title="Two versions, one name"
          example={CASES.candidate}
          steps={[
            ['Build kb-v42', 'From the curated pages.'],
            ['Test kb-v42', 'With the same questions as kb-v41.'],
            [
              'Move the name “live”',
              'Search always asks for “live”. The name moves from v41 to v42 in one step.',
            ],
            ['Keep kb-v41', 'For a few days. Going back means moving the name again.'],
          ]}
        />
        <p>For a single edited page, updating the live index in one transaction is enough.</p>
      </>
    ),
  },
  tests: {
    title: 'Test questions',
    content: () => (
      <>
        <p>
          Real questions with the page that answers each one. Include some that have no answer, and
          some asked by a person who may not see it.
        </p>
        <Flow
          title="What to compare"
          example={CASES.tests}
          steps={[
            [
              'Newly broken',
              'Questions that worked before and fail now. One of them is reason enough to stop.',
            ],
            ['Newly fixed', 'Confirms that your change did what you wanted.'],
            ['The total', 'Useful as a trend. It hides a broken question behind a fixed one.'],
          ]}
        />
        <p>
          <LessonLink id="rag-production" section="measure">
            How search is scored.
          </LessonLink>
        </p>
      </>
    ),
  },
  live: {
    title: 'Live version',
    content: () => (
      <>
        <p>
          What readers search right now. Keep its version number in every log line, so that you can
          explain an answer from last Tuesday.
        </p>
        <Flow
          title="Watch it after the switch"
          example={CASES.live}
          steps={[
            [
              'Questions without a result',
              'A jump right after a switch means that pages are missing.',
            ],
            [
              'Age of the oldest waiting change',
              'Tells you that a connector has stopped. Nothing else will.',
            ],
            ['Reports of wrong answers', 'Slower, but the only number that comes from readers.'],
          ]}
        />
      </>
    ),
  },
  schema: {
    title: 'House rules',
    content: () => (
      <>
        <p>
          A page that tells the agent how the wiki works: which kinds of page exist, how to name
          them, when to merge, how to cite. Improve it whenever the agent does something you
          dislike.
        </p>
        <pre className="payload">{`# Rules for this wiki
- One page per customer, product and decision.
- Every fact links to a file in raw/.
- Two sources disagree? Write both down
  under "Open questions". Do not choose.
- After each change, update index.md
  and add a line to log.md.`}</pre>
        <p>
          It is an ordinary instruction file, like the ones coding agents read.{' '}
          <LessonLink id="agent-context">More on giving agents context.</LessonLink>
        </p>
      </>
    ),
  },
  wiki: {
    title: 'The wiki',
    content: () => (
      <>
        <p>
          Markdown pages about people, products and ideas that link to each other. The agent writes
          them. You read them and ask for corrections.
        </p>
        <Flow
          title="What one new source changes"
          example={CASES.wiki}
          steps={[
            ['A summary page', 'What the source says, with a link to the original.'],
            [
              'Existing pages',
              <p key="e">
                Facts are added where they belong.{' '}
                <Source href="https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f">
                  Karpathy
                </Source>{' '}
                reports that one source may touch 10 to 15 pages.
              </p>,
            ],
            ['The index', 'One line per page, so that the agent knows what to open.'],
            [
              'The log',
              'Date, source and pages changed, so that a mistake can be traced and undone.',
            ],
          ]}
        />
      </>
    ),
  },
  librarian: {
    title: 'The agent that maintains it',
    content: () => (
      <>
        <p>
          A language model with tools to read the raw files and edit the wiki. It does the work
          people give up on: cross-links, summaries and updating ten pages after one change.
        </p>
        <Flow
          title="Its three jobs"
          example={CASES.librarian}
          steps={[
            ['Add', 'Read a new source and work it into the pages.'],
            [
              'Answer',
              'Read the index, open a few pages, reply with links. A good answer can become a page.',
            ],
            ['Tidy up', 'Look for contradictions, old claims, and pages that nothing links to.'],
          ]}
        />
        <p>
          Its mistakes become “facts” that it reads later. That is why each claim needs a source,
          and important pages need a person.
        </p>
      </>
    ),
  },
  review: {
    title: 'Review by a person',
    content: () => (
      <>
        <p>
          The agent proposes a change, like a pull request, and someone who knows the subject
          accepts or rejects it.
        </p>
        <Flow
          title="Keep the queue short"
          example={CASES.review}
          steps={[
            ['Accept alone', 'New links, spelling, summaries of a source that is already trusted.'],
            ['Ask the owner', 'Changed numbers, rules and prices, or two sources that disagree.'],
            ['Refuse', 'Changes based only on text that outsiders can write.'],
          ]}
        />
      </>
    ),
  },
}
