import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Compare, Diagram } from '../diagram'
import { EXAMPLES } from '../examples'
import { Sources } from '../ui'
import { CASES } from './cases'
import { CONFLICT, CONFLICT_STEPS, PLANNING, SHAPES } from './diagrams'
import { BriefFigure, SubagentFigure, TeamTimeline } from './figures'
import { QUESTIONS } from './questions'

export default function AgentTeams() {
  return (
    <LessonPage
      id="agent-teams"
      hero={
        <p>
          A long task needs a plan, and a wide one may need more than one agent. Both help for the
          same reason: they control what each model has in front of it.
        </p>
      }
      tldr="Let an agent plan before it acts. Add more agents when parts of the work are independent and a single window would overflow, not because a team sounds smarter."
      example="To compare five cities for an office, a lead gives each worker one city. To write the contract, one agent does it alone."
      questions={QUESTIONS}
    >
      <Section
        id="plan"
        tldr="Planning means writing the steps down before doing them, and updating the list along the way."
        example="“1. Find where dates are parsed. 2. Add a failing test. 3. Fix it. 4. Run all tests.” Now it is easy to see what is missing."
        figures={<Compare title="Two ways to work through a task" variants={PLANNING} />}
      >
        <p>
          Modern models plan inside their reasoning too. A written plan adds two things: a person
          can correct it, and it survives when the window is summarised.
        </p>
        <p>Skip it for small tasks. A plan for a one-line fix is just a delay.</p>
      </Section>

      <Section
        id="window"
        tldr="A subagent is a second agent loop with its own empty window. It does a side job and returns a short report."
        example="You send a colleague to the archive. They read for an hour and come back with one page."
        figures={<SubagentFigure />}
      >
        <p>
          For the main agent, a subagent is just a tool. It writes a task, waits, and gets text
          back.
        </p>
        <p>
          The report is also the weak point. Whatever the subagent leaves out, the main agent will
          never know. For large results, let it write a file and return the path.
        </p>
      </Section>

      <Section
        id="shapes"
        tldr="Most working systems use one of a few simple shapes. Each one solves a different problem."
        example="A research tool uses a lead with workers. A coding tool adds a reviewer. A support line hands over between departments."
        figures={
          <>
            <Compare title="Who talks to whom" variants={SHAPES} />
            <CodeExample title="A lead with parallel workers" samples={EXAMPLES.team} />
          </>
        }
      >
        <p>
          Notice what is missing: a free group chat of agents. It makes a nice demo, but agents are
          still weak at coordinating in real time, and errors spread quickly between them.
        </p>
      </Section>

      <Section
        id="brief"
        tldr="A worker knows only what the lead writes to it. Say what to find, what to leave out, where to look, how long, and what to return."
        example="“Research the chip shortage” sent three workers to the same articles. Clear borders between their tasks fixed it."
        figures={<BriefFigure />}
      >
        <p>
          The lead is a model as well, so your prompt has to teach it to write good briefs and to
          match the number of workers to the task. Early versions of Anthropic’s system started 50
          for a simple question.
        </p>
      </Section>

      <Section
        id="writer"
        tldr="Reading in parallel is safe. Writing in parallel produces pieces that do not fit, because every action hides decisions."
        example="Two people painting one portrait, each in their own room, will not paint the same face."
        figures={<Diagram title="Two agents, one game" example={CASES.conflict} spec={CONFLICT} steps={CONFLICT_STEPS} />}
      >
        <p>
          Splitting does work when the border is real, for example two services with an agreed API,
          or separate branches that are reviewed one after the other.
        </p>
      </Section>

      <Section
        id="price"
        tldr="A team finishes sooner, uses several times the tokens, and is harder to debug. It has to be worth it."
        example="A legal comparison due tomorrow is worth 15 times the tokens of a chat. A weather question is not."
        figures={
          <>
            <TeamTimeline />
            <Video
              id="ow1we5PzK-o"
              title="The Multi-Agent Architecture That Actually Ships"
              author="Luke Alvoeiro, Factory, 18 min"
              why="How one company runs multi-day projects with a planner, workers and validators, and why it lets only one agent change code at a time."
            />
          </>
        }
      >
        <p>
          Try one good agent first and measure it. In Anthropic’s tests, moving to a better model
          helped more than doubling the token budget of the old one.
        </p>
        <Sources
          sources={[
            {
              title: 'How we built our multi-agent research system',
              publisher: 'Anthropic',
              date: 'Jun 2025',
              href: 'https://www.anthropic.com/engineering/multi-agent-research-system',
            },
            {
              title: 'Don’t build multi-agents',
              publisher: 'Cognition',
              date: 'Jun 2025',
              href: 'https://cognition.com/blog/dont-build-multi-agents',
            },
            {
              title: 'Multi-agents: what’s actually working',
              publisher: 'Cognition',
              date: '2026',
              href: 'https://cognition.com/blog/multi-agents-working',
            },
            {
              title: 'A2A v1.0: a builder’s guide',
              publisher: 'Agentic AI Foundation',
              date: '2026',
              href: 'https://aaif.io/blog/a2a-v1-0-a-builder-s-guide-part-1-discovery-tasks-and-clients',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
