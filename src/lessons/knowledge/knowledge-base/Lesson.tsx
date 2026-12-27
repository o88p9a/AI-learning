import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Builder } from '../Builder'
import { EXAMPLES } from '../examples'
import { Diagram, LessonLink, Sources } from '../ui'
import { SYSTEM, SYSTEM_STEPS } from './diagrams'
import {
  BuyFigure,
  CoverageFigure,
  FirstVersion,
  FormsFigure,
  FormSort,
  SizeFigure,
} from './figures'
import { QUESTIONS } from './questions'

export default function KnowledgeBase() {
  return (
    <LessonPage
      id="knowledge-base"
      hero={
        <>
          <p>
            An assistant can only be as good as the pages it reads. Here is a messy pile of them. Do
            one step at a time and watch the answers change.
          </p>
          <Builder />
        </>
      }
      tldr="A knowledge base is a collection of pages that someone has chosen, cleaned and dated, and keeps up to date, so that people and AI systems can rely on it."
      example="Your company has three refund rules in three places. A search finds all three. A knowledge base contains the valid one, says since when, and names who to ask."
      questions={QUESTIONS}
    >
      <Section
        id="what"
        tldr="It is a pipeline with people in it. Text flows from the sources to the reader, and questions flow back to the people who can fix the text."
        example="A customer asks where data is stored, and no page says so. The question lands on a list, support writes the page, and the next customer gets an answer."
        figures={<Diagram title="The whole system" spec={SYSTEM} example={CASES.system} steps={SYSTEM_STEPS} />}
      >
        <p>
          <LessonLink id="rag">RAG</LessonLink> is the part that answers a question from documents.
          The knowledge base is what it answers from. A perfect search over wrong pages gives wrong
          answers, quickly and with a source.
        </p>
        <p>
          The same knowledge base can serve a chat assistant, an agent, a search page and new
          colleagues. That is why it deserves to be built as a product of its own.
        </p>
      </Section>

      <Section
        id="questions"
        tldr="Collect real questions before you connect anything. They tell you which sources matter and later prove that it works."
        example="The shared drive has 60,000 files and answers nothing new. The help centre has 200 pages and answers a third of the questions."
        figures={
          <>
            <CoverageFigure />
            <CodeExample title="Which source comes next" samples={EXAMPLES.coverage} />
          </>
        }
      >
        <p>
          The usual start is to connect everything and see what happens. Then every search has to
          find the right page among thousands of useless ones.
        </p>
        <p>
          Turn it around. For each question, note where a person finds the answer today. Connect the
          sources that come up most, and leave the rest until a question needs them.
        </p>
      </Section>

      <Section
        id="form"
        tldr="Knowledge comes in several forms. Search is right for explanations, but not for live numbers, for rules that always apply, or for steps that must all be followed."
        example="“What is our refund policy?” needs a page. “How many refunds last week?” needs a query. “Always answer politely” belongs in every prompt."
        figures={
          <>
            <FormsFigure />
            <FormSort />
            <Video
              id="iUWwcG-C8OU"
              start={779}
              title="Why Can’t Anyone Answer Questions About the Business?"
              author="Garrett Galow, WorkOS, 19 min"
              why="Starts at how they teach an assistant what their tables mean and which rules apply. Good if your knowledge is mostly data."
            />
          </>
        }
      >
        <p>
          Many weak assistants have one index for everything. Then the rule “never promise a date”
          is only followed when a question happens to find it.
        </p>
        <p>Ask how the knowledge will be used, then choose the form.</p>
      </Section>

      <Section
        id="size"
        tldr="Small collections fit into the prompt. Medium ones need a list the model can read. Only large ones need a search index."
        example="80 help pages are about 32,000 tokens. Send them all with every question, and there is no search that could fail."
        figures={<SizeFigure />}
      >
        <p>
          Choose the simplest option that fits. Each step up adds a part that can fail, and work to
          keep it running.
        </p>
        <p>
          Permissions change the picture. As soon as readers may see different pages, you need a
          search that filters, even for a small collection.
        </p>
      </Section>

      <Section
        id="first"
        tldr="Take one group of readers, one source and 30 questions through all the steps by hand. Automate afterwards."
        example="In the first week, you export the help centre, delete a third of it, and answer 21 of 30 questions. Now you know what to fix."
        figures={<FirstVersion />}
      >
        <p>
          A narrow version that works from end to end shows you where the real problems are. It is
          usually the content, and rarely the technology.
        </p>
      </Section>

      <Section
        id="buy"
        tldr="Services can do the copying, the permissions and the search. Deciding what is true and who looks after it stays with you."
        example="You buy connectors for SharePoint and Confluence, and still spend most of the first month deciding which pages are valid."
        figures={<BuyFigure />}
      >
        <p>
          Buy when you need several common systems with permissions. Build when your sources are
          unusual, your data may not leave your systems, or one source and Postgres are enough.
        </p>
        <p>
          Either way, keep the curated pages and the test questions in your own hands. They took the
          most work, and they outlive every tool.
        </p>
        <Sources
          sources={[
            {
              title: 'Contextual retrieval, with advice for small collections',
              publisher: 'Anthropic',
              date: 'Sep 2024',
              href: 'https://www.anthropic.com/engineering/contextual-retrieval',
            },
            {
              title: 'LLM wiki',
              publisher: 'Andrej Karpathy',
              date: 'Apr 2026',
              href: 'https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
