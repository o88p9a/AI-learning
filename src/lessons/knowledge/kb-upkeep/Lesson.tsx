import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { EXAMPLES } from '../examples'
import { Diagram, LessonLink, Source, Sources } from '../ui'
import { GATE, GATE_STEPS, WIKI, WIKI_STEPS } from './diagrams'
import {
  AgingFigure,
  CoverageBoard,
  DecayFigure,
  GapLoop,
  GapSort,
  GateFigure,
  LaunchFigure,
  RemovalFigure,
  WriteRiskFigure,
} from './figures'
import { QUESTIONS } from './questions'

export default function KbUpkeep() {
  return (
    <LessonPage
      id="kb-upkeep"
      hero={
        <>
          <p>
            On launch day everything is right. Then prices change, people leave and products get new
            names. Move the sliders to see how quickly a knowledge base goes wrong.
          </p>
          <DecayFigure />
        </>
      }
      tldr="Test the content with real questions, publish changes only if nothing breaks, let failed questions tell you what to write, and give every page an owner and a reason to be reviewed."
      example="On Monday the list shows 40 questions about data regions. On Tuesday support writes the page, the tests pass, and on Wednesday nobody asks a person any more."
      questions={QUESTIONS}
    >
      <Section
        id="coverage"
        tldr="A wrong answer has one of three causes: the page does not exist, it is not found, or another page wins. Each needs a different fix."
        example="“Where is my data stored?” finds nothing. No setting helps, because nobody ever wrote it down."
        figures={<CoverageBoard />}
      >
        <p>
          Check in this order. Teams often spend weeks on search settings for questions that no page
          answers.
        </p>
        <p>
          <LessonLink id="rag-production" section="measure">
            Search metrics
          </LessonLink>{' '}
          tell you how well existing pages are found. They say nothing about pages that are missing,
          or about pages that are found and wrong.
        </p>
      </Section>

      <Section
        id="gate"
        tldr="A changed page can break an answer just as changed code can. Build the new version beside the old one, compare them, and switch only if nothing got worse."
        example="An import forgets the permissions. The test that asks as a customer finds an internal note, and the new version never goes live."
        figures={
          <>
            <Diagram title="From an edit to the live version" spec={GATE} example={CASES.gate} steps={GATE_STEPS} />
            <GateFigure />
            <CodeExample title="Publish only if nothing broke" samples={EXAMPLES.publish} />
          </>
        }
      >
        <p>
          Small edits should be live within minutes, so they only pass the quick checks. New
          sources, new parsers and new models take the full route.
        </p>
        <p>
          Write tests for different readers. The same question has one right answer for a customer
          and another for support.
        </p>
      </Section>

      <Section
        id="gaps"
        tldr="Do not try to write down everything. Collect the questions that fail, answer the most important ones, and repeat every week."
        example="Forty people ask where their data is stored. One page, written in ten minutes, answers all of them and the next four hundred."
        figures={
          <>
            <GapLoop />
            <GapSort />
            <Video
              id="_QAVExf_1uw"
              start={779}
              title="Build Your First Demand-Driven Context Base"
              author="Raj Navakoti, IKEA, 68 min"
              why="Starts at the core idea: give an agent a real task and let it list what it does not know. A workshop, so pick the parts you need."
            />
          </>
        }
      >
        <p>
          This works before the launch as well. Give an agent last month’s tickets and let it list
          the facts it would have needed. That is your first list of pages to write.
        </p>
        <p>Not every gap needs a page. Sort them first, because each kind has its own fix.</p>
      </Section>

      <Section
        id="freshness"
        tldr="Tie each page to the event that makes it wrong. A calendar reminder is the fallback for pages without such an event."
        example="A release changes the settings menu. The three pages about that menu appear in the release checklist, months before a yearly review."
        figures={<AgingFigure />}
      >
        <p>
          Outdated pages do more harm than missing ones. A missing page leads to “I don’t know”, and
          an outdated one to a wrong answer with a source.
        </p>
        <p>
          Show the date in every answer. “According to a page from March 2024” lets the reader judge
          for themselves.
        </p>
      </Section>

      <Section
        id="removal"
        tldr="A page is copied many times on its way to the reader. A deletion has to follow every copy, or the page comes back."
        example="Legal deletes a contract. It is gone from the index, but a summary of it still answers questions."
        figures={<RemovalFigure />}
      >
        <p>
          Try it before you need it. Delete a test page in the source and look for its text
          everywhere the next day.
        </p>
      </Section>

      <Section
        id="agents"
        tldr="A model can maintain a wiki: summarise sources, link pages, find contradictions. Give it read-only originals, clear rules and a person for important changes."
        example="You add an interview to a folder. The agent writes a summary, updates the pages of two customers and the index, and flags a contradiction."
        figures={
          <>
            <Diagram title="A wiki written by an agent" spec={WIKI} example={CASES.wiki} steps={WIKI_STEPS} />
            <WriteRiskFigure />
          </>
        }
      >
        <p>
          Andrej Karpathy described this pattern as an{' '}
          <Source href="https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f">
            LLM wiki
          </Source>{' '}
          in April 2026. Ordinary RAG finds the same facts anew for each question. Here, the work of
          combining them is done once and kept.
        </p>
        <p>
          It suits research, personal notes and small teams with trusted sources. For company rules
          and customer answers, people stay responsible for what the pages say.
        </p>
        <p>
          An agent’s own memory is a small knowledge base too, with the same risks.{' '}
          <LessonLink id="agent-context">How agents remember</LessonLink>
        </p>
      </Section>

      <Section
        id="launch"
        tldr="Before real readers come, check the content, the access, the tests and the operation. Most failures after a launch are on this list."
        example="Everything works, but nobody has tried it as a user without rights. That is the first thing to do today."
        figures={<LaunchFigure />}
      >
        <p>
          Want to apply all of this?{' '}
          <a href="#/design/company-search">Design a company search with permissions</a> is an
          exercise with real numbers and failures.
        </p>
        <Sources
          sources={[
            {
              title: 'PoisonedRAG',
              publisher: 'USENIX Security',
              date: '2025',
              href: 'https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag',
            },
            {
              title: 'Knowledge-Centered Service, content health',
              publisher: 'Consortium for Service Innovation',
              date: 'read Dec 2026',
              href: 'https://library.serviceinnovation.org/KCS/KCS_v6/KCS_v6_Practices_Guide/030/040/010',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
