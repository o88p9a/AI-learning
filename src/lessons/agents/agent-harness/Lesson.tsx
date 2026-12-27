import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Compare, Diagram } from '../diagram'
import { EXAMPLES } from '../examples'
import { Sources } from '../ui'
import {
  ANATOMY,
  ANATOMY_STEPS,
  HOOKS,
  LONG,
  PRUNE,
  PRUNE_STEPS,
  TURN,
  TURN_STEPS,
} from './diagrams'
import { PriceFigure, StepsFigure } from './figures'
import { QUESTIONS } from './questions'

export default function AgentHarness() {
  return (
    <LessonPage
      id="agent-harness"
      hero={
        <p>
          The loop from the first lesson fits on one screen. Products like Claude Code and Codex add
          everything that makes it reliable, and that is where most of the engineering happens.
        </p>
      }
      tldr="The harness is all the code around the model: the loop, prompts, tools, permissions, sandbox, memory, limits and checks. Agent = model + harness."
      example="The model says “run npm test”. The harness checks that this is allowed, runs it in a sandbox, shortens the output, saves it and hands it back."
      questions={QUESTIONS}
    >
      <Section
        id="parts"
        tldr="A model takes text and returns text. Every other ability of an agent comes from the harness."
        example="A racing engine alone goes nowhere. It needs wheels, brakes, a dashboard and a fuel gauge."
        figures={<Diagram title="Inside a harness" example={CASES.anatomy} spec={ANATOMY} steps={ANATOMY_STEPS} />}
      >
        <p>
          Step through the parts. Each one says what goes wrong without it, which is also a good way
          to decide whether you need it yet.
        </p>
        <p>
          An agent that only answers questions from your docs may need three of these. One that
          writes to production needs all of them.
        </p>
      </Section>

      <Section
        id="turn"
        tldr="In every turn, the harness prepares the input, calls the model, checks its requests, runs them, shortens the results and saves."
        example="One “fix the test” turn: the model asks to edit a file, the rules allow it, the edit runs, a formatter follows, and the state is saved."
        figures={
          <>
            <Diagram title="Eight steps, then around again" example={CASES.turn} spec={TURN} steps={TURN_STEPS} />
            <CodeExample title="A small but complete harness" samples={EXAMPLES.harness} />
          </>
        }
      >
        <p>
          Only step 2 is unpredictable. The others are ordinary code, so you can unit test them, and
          you should.
        </p>
        <p>
          In the code, each part is passed in as a function. That lets you test the loop with a fake
          model, and swap one part without touching the rest.
        </p>
      </Section>

      <Section
        id="hooks"
        tldr="If something has to happen every time, do not ask the model. Attach code to the moment when it should happen."
        example="“Please format your code” works most of the time. A hook that runs the formatter after each edit works every time."
        figures={<Compare title="Lint after every edit" variants={HOOKS} />}
      >
        <p>
          Hooks run at fixed points: before a tool, after a tool, or when the agent wants to stop. A
          hook before a tool can block it. One at the end can send the agent back to work.
        </p>
        <p>
          Use the prompt for taste and judgement, and code for rules. Knowing which is which is half
          of harness design.
        </p>
      </Section>

      <Section
        id="verify"
        tldr="A small chance of error per step becomes a large one over a long run. Checks after each step stop errors from piling up."
        example="At 97% per step, 30 steps in a row are right only 40% of the time."
        figures={<StepsFigure />}
      >
        <p>
          This is why coding was the first big success for agents. Compilers and tests check every
          step for free, and git undoes the bad ones.
        </p>
        <p>
          In other areas, building that check is often the real work. Look for anything a program
          can verify: totals that must match, links that must open, fields that must exist.
        </p>
      </Section>

      <Section
        id="long"
        tldr="A task of many hours needs several sessions. Each starts with an empty window, so progress has to live in files."
        example="Engineers on shifts do the same. Nobody remembers the last shift, but everyone reads the handover note."
        figures={
          <>
            <Compare title="Two designs for long work" variants={LONG} />
            <Video
              id="mR-WAvEPRwE"
              title="How to Build Agents That Run for Hours (Without Losing the Plot)"
              author="Ash Prabaker and Andrew Wilson, Anthropic, 1 h 15 min"
              why="A workshop on exactly these designs, with the experiments behind them. The part on giving the critic a different job starts at 17:50."
            />
          </>
        }
      >
        <p>
          Two mistakes kept coming back in Anthropic’s experiments. The agent tried to build
          everything at once, or it saw some progress and declared the project finished.
        </p>
        <p>
          The feature list answers both. It is a JSON file in which the agent may only change
          whether a feature passes, not what the feature is.
        </p>
      </Section>

      <Section
        id="prune"
        tldr="You add a part because the model cannot do something. Models improve, so test again which parts still earn their place."
        example="One harness split work into fixed sprints. With the next model that was no longer needed, and the sprints were removed."
        figures={
          <>
            <Diagram title="After each model upgrade" example={CASES.prune} spec={PRUNE} steps={PRUNE_STEPS} />
            <PriceFigure />
          </>
        }
      >
        <p>
          More harness is not better. It costs tokens, time and maintenance, and it is only worth it
          where the model alone falls short.
        </p>
        <Sources
          sources={[
            {
              title: 'The anatomy of an agent harness',
              publisher: 'LangChain',
              date: '2026',
              href: 'https://www.langchain.com/blog/the-anatomy-of-an-agent-harness',
            },
            {
              title: 'Effective harnesses for long-running agents',
              publisher: 'Anthropic',
              date: 'Nov 2025',
              href: 'https://anthropic.com/engineering/effective-harnesses-for-long-running-agents',
            },
            {
              title: 'Harness design for long-running apps',
              publisher: 'Anthropic',
              date: 'Mar 2026',
              href: 'https://anthropic.com/engineering/harness-design-long-running-apps',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
