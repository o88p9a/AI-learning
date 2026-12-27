import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { EXAMPLES } from '../examples'
import { Diagram, LessonLink, Sequence, Source, Sources } from '../ui'
import { CASES } from './cases'
import { LANES, MESSAGES, STAGES, STAGES_STEPS } from './diagrams'
import {
  AuditFigure,
  AuditSort,
  ChangesFigure,
  RecordFigure,
  StoreGroups,
  WhoCanRead,
} from './figures'
import { QUESTIONS } from './questions'

export default function KbSources() {
  return (
    <LessonPage
      id="kb-sources"
      hero={
        <>
          <p>
            A wiki page, a ticket and a contract have little in common. The rest of your system
            should not have to know that. Pick a source and see what it becomes.
          </p>
          <RecordFigure />
        </>
      }
      tldr="Copy documents from each source into one common format, and keep copying: every edit, every deletion and every change in who may read them."
      example="At 9:15 someone corrects the refund rule in the wiki. At 9:16 the assistant quotes the new one, and still shows it only to people who may see the page."
      questions={QUESTIONS}
    >
      <Section
        id="audit"
        tldr="Every source has to earn its place. It needs an owner, a clear standing when sources disagree, and readers you can name."
        example="The help centre gets in at once. The wiki gets in without the 1,500 pages that nobody opens. Private messages never do."
        figures={
          <>
            <AuditFigure />
            <AuditSort />
          </>
        }
      >
        <p>
          Adding a source is easy, and taking it away is hard, because by then someone relies on it.
          Say no more often than feels polite.
        </p>
        <p>
          Watch out for sources that outsiders can write to. Their text ends up in the prompt of
          your assistant.{' '}
          <LessonLink id="agent-safety">What planted instructions can do</LessonLink>
        </p>
      </Section>

      <Section
        id="connector"
        tldr="A connector keeps a bookmark in the source’s list of changes. Each run reads from there, saves what it found, and moves the bookmark."
        example="The last run stopped at change 88,120. This one reads three changes and stops at 88,123."
        figures={
          <>
            <Sequence example={CASES.messages} title="One run of a connector" lanes={LANES} messages={MESSAGES} />
            <CodeExample title="Sync with a bookmark" samples={EXAMPLES.sync} />
            <Video
              id="KJsUHnwSvTY"
              start={305}
              title="RAG for VPs of AI"
              author="Jerry Liu, LlamaIndex, 27 min"
              why="Starts at the plumbing behind the data. The talk is from 2024, but you will still meet the problems it lists."
            />
          </>
        }
      >
        <p>
          Many systems offer such a list. Google Drive calls the bookmark a{' '}
          <Source href="https://developers.google.com/drive/manage-changes">page token</Source>, and
          its notifications only say that something has changed. You still have to read the list.
        </p>
        <p>
          Every run must be safe to repeat, because runs crash. Writing the same document twice has
          to give the same result as writing it once.
        </p>
      </Section>

      <Section
        id="changes"
        tldr="A list of edited pages contains no deleted pages and no changed permissions. Combine fast events with a slow, complete comparison."
        example="A page is deleted because it is wrong. An hourly check for edits never hears about it, and the assistant goes on quoting it."
        figures={<ChangesFigure />}
      >
        <p>
          Events are quick but get lost: your server restarts, or the source gives up after a few
          tries. A full comparison is slow but misses nothing. Together, one covers for the other.
        </p>
        <p>
          Measure the age of the oldest change that is still waiting, and set an alert on it. A
          connector that stopped three weeks ago looks the same as a quiet source.
        </p>
      </Section>

      <Section
        id="stages"
        tldr="Store the result of each stage. Then a change only repeats the stages after it, and you never have to download everything twice."
        example="A better PDF parser runs over the raw copy in 20 minutes. Downloading 60,000 files again would take a week."
        figures={<Diagram title="What has to run again?" spec={STAGES} example={CASES.stages} steps={STAGES_STEPS} />}
      >
        <p>
          You will change the parser, the passage size and the embedding model more often than you
          expect. Step through five kinds of change and see how far each one reaches.
        </p>
      </Section>

      <Section
        id="permissions"
        tldr="Who may read a page depends on the page, its folder, and groups inside groups. Copy all of that, and look up people’s groups when they ask."
        example="Ben leaves Finance at noon. Ben’s next question at 12:05 must not find the budget, although no page has changed."
        figures={
          <>
            <WhoCanRead />
            <StoreGroups />
          </>
        }
      >
        <p>
          The copy may be stricter than the source, but never more generous. If you cannot work out
          who may read a page, leave it out and count it, so that you notice when there are many.
        </p>
        <p>
          Before the launch, look at what is shared with everyone. Search finds the salary list that
          someone left in a public folder years ago.
        </p>
        <Sources
          sources={[
            {
              title: 'How often connectors refresh',
              publisher: 'Glean docs',
              date: 'read Dec 2026',
              href: 'https://docs.glean.com/connectors/crawling-refresh-rates',
            },
            {
              title: 'Connector settings',
              publisher: 'Onyx docs',
              date: 'read Dec 2026',
              href: 'https://docs.onyx.app/admins/connectors/overview.md',
            },
            {
              title: 'Track changes',
              publisher: 'Google Drive docs',
              date: 'read Dec 2026',
              href: 'https://developers.google.com/drive/manage-changes',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
