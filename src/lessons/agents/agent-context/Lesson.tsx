import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Compare, Diagram } from '../diagram'
import { EXAMPLES } from '../examples'
import { Sources } from '../ui'
import { FIT, FIT_STEPS, LOOKUP, MEMORY, MEMORY_STEPS } from './diagrams'
import { CacheFigure, CostFigure, WindowFigure, WindowSimulator } from './figures'
import { QUESTIONS } from './questions'

export default function AgentContext() {
  return (
    <LessonPage
      id="agent-context"
      hero={
        <p>
          An agent can work for hours, but the model forgets everything after each call. What it
          sees next is up to your code, and choosing that well is called context engineering.
        </p>
      }
      tldr="The context window is all the text the model can see in one call. It is limited, it costs money on every turn, and the model gets worse at using it as it fills up."
      example="Think of a desk. You can work on what lies on it, everything else is in the cabinet, and with too much paper you stop finding things."
      questions={QUESTIONS}
    >
      <Section
        id="window"
        tldr="The model knows what it learned in training and what is in the window right now. Nothing else, not even its own last answer."
        example="In a coding agent, most of the window is old tool results: files, logs and test output it has already used."
        figures={<WindowFigure />}
      >
        <p>
          A larger window does not solve this. Recall gets worse as the window fills, an effect
          called context rot, and it shows up in every model, in some more gently than in others.
        </p>
        <p>
          So the goal is not to fit in as much as possible. It is to find the smallest set of text
          that lets the model take the next step well.
        </p>
      </Section>

      <Section
        id="cost"
        tldr="Each turn sends the whole conversation again. Double the turns, and you pay for roughly four times the input."
        example="A run that ends with 68,000 tokens has sent more than a million in total after 30 turns."
        figures={<CostFigure />}
      >
        <p>
          Prompt caching makes long runs affordable. The provider keeps its work on the beginning of
          your prompt and charges much less when the next call starts with the same text.
        </p>
        <p>
          Agents read far more than they write. Manus, a general agent, reported about 100 input
          tokens for each output token, so the input is where the money goes.
        </p>
      </Section>

      <Section
        id="cache"
        tldr="A cache only works from the first token up to the first difference. Put what never changes at the start and add new things at the end."
        example="A clock in the first line of the prompt makes every request new. Moved to the last message, it costs almost nothing."
        figures={<CacheFigure />}
      >
        <p>
          This explains some odd design choices in agents. They add messages like “the working
          folder is now X” at the end instead of correcting the earlier line.
        </p>
        <p>
          It also works against tidying up. Removing text from the middle saves space, but
          everything after it must be processed again.
        </p>
      </Section>

      <Section
        id="full"
        tldr="Before the window is full, clear old tool results. If that is not enough, summarise. Give large side jobs to a subagent with its own window."
        example="A log of 9,000 tokens becomes “[cleared, call the tool again if you need it]”."
        figures={
          <>
            <WindowSimulator />
            <Diagram title="A cleanup that starts gently" example={CASES.fit} spec={FIT} steps={FIT_STEPS} />
            <CodeExample title="Clear first, then summarise" samples={EXAMPLES.context} />
          </>
        }
      >
        <p>
          Test the summary prompt on real, long runs. First make sure it keeps everything that
          matters, then make it shorter.
        </p>
        <p>
          Keep failed attempts and their errors in the window for a while. They stop the model from
          trying the same thing again.
        </p>
      </Section>

      <Section
        id="lookup"
        tldr="Give the agent a map and tools to look things up. Load in advance only what nearly every task needs."
        example="Instead of a whole repository, the agent gets a list of folders and a search tool, and reads 12 lines."
        figures={
          <>
            <Compare title="Three ways to give an agent knowledge" variants={LOOKUP} />
            <Video
              id="rmvDxxNubIg"
              start={172}
              title="No Vibes Allowed: Solving Hard Problems in Complex Codebases"
              author="Dex Horthy, HumanLayer, 20 min"
              why="Starts at the idea of the context window as a scarce resource, then shows how research, plan and build steps keep it small."
            />
          </>
        }
      >
        <p>
          This is retrieval too, with the model doing the searching. The retrieval lessons cover the
          version where your code searches before the model is called.
        </p>
        <p>
          Looking things up takes extra turns. A good mix loads a short project file at the start
          and leaves the rest for later.
        </p>
      </Section>

      <Section
        id="memory"
        tldr="Long-term memory is text stored outside the window and put back in later. The model does not learn from it. It reads it."
        example="An agent writes “tests need port 5433” to a file. Tomorrow’s session starts by reading that file."
        figures={<Diagram title="From one day to the next" example={CASES.memory} spec={MEMORY} steps={MEMORY_STEPS} />}
      >
        <p>
          The simplest form is a text file in the project, such as AGENTS.md. Large systems store
          many notes in a database and search them, with the same problems as any search.
        </p>
        <p>
          Writing is easy. The hard parts are deciding what deserves a note, noticing when it is out
          of date, and not letting strangers write to it.
        </p>
        <Sources
          sources={[
            {
              title: 'Effective context engineering for AI agents',
              publisher: 'Anthropic',
              date: 'Sep 2025',
              href: 'https://anthropic.com/engineering/effective-context-engineering-for-ai-agents',
            },
            {
              title: 'Context engineering for AI agents: lessons from building Manus',
              publisher: 'Manus',
              date: 'Jul 2025',
              href: 'https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus',
            },
            {
              title: 'Unrolling the Codex agent loop',
              publisher: 'OpenAI',
              date: 'Jan 2026',
              href: 'https://openai.com/index/unrolling-the-codex-agent-loop',
            },
            {
              title: 'Prompt caching',
              publisher: 'Claude docs',
              date: 'read Dec 2026',
              href: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
