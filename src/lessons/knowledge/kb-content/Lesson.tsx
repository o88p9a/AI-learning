import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { EXAMPLES } from '../examples'
import { LessonLink, Source, Sources } from '../ui'
import {
  CleanFigure,
  ConflictFigure,
  DuplicateFigure,
  LeaveOutFigure,
  MapFigure,
  MetadataFigure,
  TrustFigure,
  WriteFigure,
} from './figures'
import { QUESTIONS } from './questions'

export default function KbContent() {
  return (
    <LessonPage
      id="kb-content"
      hero={
        <>
          <p>
            Collecting documents is the easy half. Now they contradict each other, repeat each
            other, and half of them should not be there.
          </p>
          <TrustFigure />
        </>
      }
      tldr="Remove what answers nothing, keep one current page for each topic, and write it so that a single paragraph makes sense alone. Then add the details that search and readers need."
      example="Three refund pages become one. It says “valid since 1 March 2026”, names its owner, and can also be found with the words “money back”."
      questions={QUESTIONS}
    >
      <Section
        id="remove"
        tldr="Every page you leave out is one that cannot be found by mistake. Clean the text first, then decide which pages may stay."
        example="A menu with the entry “Cancel my plan” puts the pricing page first for every question about cancelling."
        figures={
          <>
            <CleanFigure />
            <LeaveOutFigure />
          </>
        }
      >
        <p>
          People skip a menu without noticing it. Search counts its words like any others, on every
          single page.
        </p>
        <p>
          Let rules do the bulk of the work and log what they remove, with the reason. Sooner or
          later someone will ask why their page is missing.
        </p>
      </Section>

      <Section
        id="duplicates"
        tldr="If five copies of a page fill the first five results, the page with the rest of the answer never reaches the model."
        example="“Refund policy” and “Copy of Refund policy FINAL v2” share 82% of their word sequences. One of them can go."
        figures={
          <>
            <DuplicateFigure />
            <CodeExample title="Finding near copies" samples={EXAMPLES.duplicates} />
          </>
        }
      >
        <p>
          Copies add nothing. In a{' '}
          <Source href="https://arxiv.org/abs/2608.13956">2026 experiment</Source> with made-up
          facts, giving a model the same document two to five times did not make its answers
          significantly better. Different documents about the same fact did.
        </p>
        <p>
          Similar pages are not always copies. Versions for two plans or two countries differ in a
          single number, and that number is the answer.
        </p>
      </Section>

      <Section
        id="conflicts"
        tldr="First find out why two pages disagree. One may be old, both may be right for different cases, or the question may be open."
        example="“2 GB” and “10 GB” are both right, for two plans. “14 days” and “30 days” are not, because the rule changed."
        figures={
          <>
            <ConflictFigure />
            <CodeExample title="Choosing the current version" samples={EXAMPLES.current} />
          </>
        }
      >
        <p>
          Settle contradictions before they are indexed. At question time, a model would have to do
          it again for each reader, and it is{' '}
          <Source href="https://arxiv.org/abs/2506.08500">not reliable at it</Source>.
        </p>
        <p>
          A program can choose by date and by source. It cannot know that two rules apply to
          different customers, so show such pairs to the owner.
        </p>
      </Section>

      <Section
        id="write"
        tldr="Search returns a paragraph, not a page. Each one has to name its subject, give exact numbers, and work without the text around it."
        example="“It can be up to 2 GB, others get more, see above” becomes “On the Business plan, the limit is 10 GB per file.”"
        figures={
          <>
            <WriteFigure />
            <CodeExample title="Checks for pages" samples={EXAMPLES.lint} />
          </>
        }
      >
        <p>
          Companies that run support assistants give the same advice.{' '}
          <Source href="https://fin.ai/help/en/articles/10625127-optimizing-content-for-fin">
            Intercom
          </Source>{' '}
          asks for one topic per heading, exact limits and written steps beside every image.{' '}
          <Source href="https://docs.kapa.ai/improving/writing-best-practices">Kapa</Source> adds
          exact error messages and simple tables.
        </p>
        <p>
          All of this helps human readers too. They also arrive from a search in the middle of a
          page.
        </p>
      </Section>

      <Section
        id="metadata"
        tldr="Store a few details with each page: who it is for, what it is about, since when it is valid and who owns it. Search can then skip what cannot be right."
        example="A customer asks about files. Three filters leave 12 of 240 pages, and the right one is easy to spot."
        figures={
          <>
            <MetadataFigure />
            <CodeExample title="A finished page" samples={EXAMPLES.page} />
          </>
        }
      >
        <p>
          Five details that are always filled in beat twenty that are not. Take most of them from
          the source and check them automatically.
        </p>
        <p>
          The line <code>also_called</code> is worth the most for its size. Fill it with the words
          from real questions.
        </p>
      </Section>

      <Section
        id="map"
        tldr="Agents can also browse. Clear names and an index page with one line per page let them go straight to the right one."
        example="With “storage/data-region.md” an agent needs two lists and one page. With “Team stuff/page-b.md” it opens page after page."
        figures={
          <>
            <MapFigure />
            <Video
              id="wzWNYDY7toc"
              start={266}
              title="From Raw Documents to AI-Ready Data"
              author="Jeff Koss and Leo Platzer, Collibra, 22 min"
              why="Starts at competing versions of the truth. They turn 339 mixed files into a small, trusted collection and give agents a folder map."
            />
          </>
        }
      >
        <p>
          Organise by what readers ask about, not by which team wrote it. Teams get renamed, and
          nobody outside knows what “Platform Enablement” does.
        </p>
        <p>
          The same pattern works for a folder of notes that a coding agent reads.{' '}
          <LessonLink id="agent-context">How agents manage their context</LessonLink>
        </p>
        <Sources
          sources={[
            {
              title: 'Stale-Document Poisoning',
              publisher: 'arXiv',
              date: 'Sep 2026',
              href: 'https://arxiv.org/abs/2609.31342',
            },
            {
              title: 'EnterpriseRAG-Bench',
              publisher: 'arXiv',
              date: 'May 2026',
              href: 'https://arxiv.org/abs/2605.05253',
            },
            {
              title: 'Optimizing content for Fin',
              publisher: 'Intercom',
              date: 'Nov 2026',
              href: 'https://fin.ai/help/en/articles/10625127-optimizing-content-for-fin',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
