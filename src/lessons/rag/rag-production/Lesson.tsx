import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { EXAMPLES } from '../examples'
import { Source } from '../parts'
import { AccessFigure, DiagnoseFigure, JudgeFigure, MetricsFigure, PatternsFigure, SpeedFigure, SystemMap } from './figures'
import { QUESTIONS } from './questions'

export default function RagProduction() {
  return (
    <LessonPage
      id="rag-production"
      hero={
        <>
          <p>
            A demo takes a day. Keeping it right, fast and safe is the real work. This is the whole system,
            and you can break it.
          </p>
          <SystemMap />
        </>
      }
      tldr="Test search and answers separately, record what happened for every question, enforce permissions inside the search, and plan for each part to fail."
      example="A user reports a wrong answer. Your trace shows that the right page was found at position 14 and cut off at 10, so you know what to change."
      questions={QUESTIONS}
    >
      <Section
        id="measure"
        tldr="Write down questions and the passages that answer them. Then you can score search in seconds, without calling a language model."
        example="50 questions, and the right passage is in the top 10 for 41 of them. That is your starting point: 82%."
        figures={
          <>
            <MetricsFigure />
            <CodeExample title="The metrics in code" samples={EXAMPLES.metrics} />
          </>
        }
      >
        <p>
          Without this, every change is a matter of opinion. With it, you try five chunk sizes before
          lunch and know which one won.
        </p>
        <p>
          Fifty questions are enough to start. Choosing them well matters more than having many.
        </p>
      </Section>

      <Section
        id="judge"
        tldr="Ask three things: are the passages about the question, does the answer follow from them, and does it address the question?"
        example="“Your workspace stays open” is true and has a source. It is still a poor answer to “How do I cancel?”"
        figures={<JudgeFigure />}
      >
        <p>
          Each measure points at a different part of the system. One overall score would tell you that
          something is wrong, but not what.
        </p>
        <p>
          A second model can do the grading. Check it against your own judgement first, and again
          whenever you change it.
        </p>
      </Section>

      <Section
        id="diagnose"
        tldr="Follow the right passage through the system. The step where it disappears is the one to fix."
        example="In the index: yes. In the top 100: yes. In the prompt: no. So look at the reranker or the cut-off."
        figures={<DiagnoseFigure />}
      >
        <p>
          Do this before changing anything. People often rewrite the prompt for a week when the passage
          was never found.
        </p>
      </Section>

      <Section
        id="speed"
        tldr="Search is fast. Most of the wait is the language model reading and writing. Show the answer while it is written."
        example="Search takes 75 ms and writing takes three seconds. Making search twice as fast changes nothing for the user."
        figures={
          <>
            <SpeedFigure />
            <CodeExample title="The whole pipeline, ready for failures" samples={EXAMPLES.pipeline} />
          </>
        }
      >
        <p>
          The code runs both searches at once, continues if one of them fails, declines when nothing
          scores well, and records what it did.
        </p>
      </Section>

      <Section
        id="access"
        tldr="The search itself must skip what the user may not read. If a passage reaches the prompt, assume the user can get it out."
        example="An employee asks about pay. Text from “Salaries of the board” must never leave the database."
        figures={<AccessFigure />}
      >
        <p>
          A company search with an assistant on top finds everything that was shared too widely by
          mistake. Review the permissions in the sources before launch.
        </p>
        <p>
          The filter also affects the quality of results. <a href="#/rag-indexes/filter">Filters can leave you with nothing</a>{' '}
          shows why.
        </p>
      </Section>

      <Section
        id="patterns"
        wide
        tldr="Most questions need one good search. Some need several, some need a summary of everything, and some need a database instead."
        example="“How do I cancel?” takes one search. “Compare our refund rules with last year’s” takes at least two."
        figures={<PatternsFigure />}
      >
        <p>
          Start with one search and measure which questions fail. Add a pattern only for a group of
          questions that needs it.
        </p>
        <p>
          The trend is towards letting the model decide when and how to search.{' '}
          <Source href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents">Anthropic describes</Source>{' '}
          a mix: load some context in advance for speed, and let the agent look up the rest. It is slower
          per question, and it needs good search tools all the same.{' '}
          <Source href="https://arxiv.org/abs/2404.16130">GraphRAG</Source> covers questions about a whole
          collection.
        </p>
      </Section>
    </LessonPage>
  )
}
