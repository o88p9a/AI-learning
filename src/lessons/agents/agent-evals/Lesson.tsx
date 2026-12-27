import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Compare, Diagram } from '../diagram'
import { EXAMPLES } from '../examples'
import { SortExercise, Sources } from '../ui'
import { GRADERS, PARTS, PARTS_STEPS, SUITE, SUITE_STEPS } from './diagrams'
import { OutcomeFigure, RepeatFigure, TraceFigure } from './figures'
import { QUESTIONS } from './questions'

export default function AgentEvals() {
  return (
    <LessonPage
      id="agent-evals"
      hero={
        <p>
          You change one line in the prompt. Did the agent get better, or only different? Without
          tests, you find out from your users.
        </p>
      }
      tldr="An eval gives the agent a task, lets it work in a test world, and checks the result. Run each task several times, because an agent does not behave the same way twice."
      example="“Refund order 1042.” Run it ten times on a test shop, then look in the database. Nine correct refunds make a pass rate of 90%."
      questions={QUESTIONS}
    >
      <Section
        id="parts"
        tldr="An eval has a task, a fresh world, a trial, evidence and graders. Everything else is built from these."
        example="A driving test works like this: a route, a car, one drive, and an examiner with a list."
        figures={
          <Diagram title="One task, from prompt to pass rate" example={CASES.parts} spec={PARTS} steps={PARTS_STEPS} />
        }
      >
        <p>
          A unit test calls a function and compares one value. An agent takes many steps, uses tools
          and may find several correct solutions, so its test needs more parts.
        </p>
        <p>
          Write one solution yourself that passes. This proves that the task can be solved and that
          the graders work.
        </p>
      </Section>

      <Section
        id="outcome"
        tldr="Agents can claim success without having it. Look at the state of the world, and check that nothing else changed."
        example="“I booked your flight” is a message. A row in the bookings table is a booking."
        figures={<OutcomeFigure />}
      >
        <p>
          Try all three runs. Only one grader is right every time, and it is the one that ignores
          both the words and the route.
        </p>
        <p>
          Paths still matter in a few cases, such as “the agent must ask before it pays”. Test those
          as separate rules.
        </p>
      </Section>

      <Section
        id="graders"
        tldr="Use code where the answer is exact, a model where it takes judgement, and people to define what good means."
        example="Code checks the refund amount, a model checks the tone, and once a month an expert checks the model."
        figures={
          <>
            <Compare title="Three kinds of graders" variants={GRADERS} />
            <SortExercise
              title="Which grader fits?"
              options={[
                { id: 'code', name: 'Code' },
                { id: 'model', name: 'Model' },
                { id: 'person', name: 'Person' },
              ]}
              items={[
                {
                  text: 'All tests in the repository pass',
                  answer: 'code',
                  why: 'Exact, fast and free.',
                },
                {
                  text: 'The summary makes no claim that the source does not support',
                  answer: 'model',
                  why: 'It needs reading and judgement, for many runs.',
                },
                {
                  text: 'What a good answer to a medical question looks like',
                  answer: 'person',
                  why: 'Experts set the standard, and the rubric follows from it.',
                },
                {
                  text: 'The agent never called delete_account',
                  answer: 'code',
                  why: 'Search the list of tool calls. No judgement needed.',
                },
              ]}
            />
          </>
        }
      >
        <p>
          Prefer several small graders to one that gives marks from 1 to 10. “Polite: yes, correct:
          no” tells you what to fix, and “6” does not.
        </p>
      </Section>

      <Section
        id="repeat"
        tldr="Run each task several times. Then choose the number that fits your product: does one success count, or must every run work?"
        example="At 75% per try, three tries give you one success 98% of the time, but three successes only 42% of the time."
        figures={
          <>
            <RepeatFigure />
            <CodeExample title="A small eval runner" samples={EXAMPLES.evals} />
          </>
        }
      >
        <p>
          On τ-bench, a benchmark for customer service, a leading model of 2024 solved fewer than
          half of the tasks. Success in all eight of eight tries came to under 25% for the retail
          tasks.
        </p>
      </Section>

      <Section
        id="suite"
        tldr="Start with 20 to 50 tasks from real failures. Tasks that pass reliably become your safety net."
        example="A customer received a refund twice. Fix it, and add “do not refund twice” to the tasks, so that it stays fixed."
        figures={
          <>
            <Diagram title="How a set of evals grows" example={CASES.suite} spec={SUITE} steps={SUITE_STEPS} />
            <Video
              id="Xfl50508LZM"
              title="Ship Real Agents: Hands-On Evals for Agentic Applications"
              author="Laurie Voss, Arize, 2 h 4 min"
              why="A full workshop: from the first trace, through writing graders, to comparing two versions of an agent."
            />
          </>
        }
      >
        <p>
          Include cases where the agent should not act. If every task ends in a refund, you will
          train yourself an agent that refunds everything.
        </p>
        <p>
          In production, add what a test set cannot show: costs, response times, complaints, and a
          sample of real conversations read by a person.
        </p>
      </Section>

      <Section
        id="trace"
        tldr="A trace records every step of a run. Read it to find where a mistake began, which is often earlier than where it shows."
        example="The answer was wrong because of a bad search result three steps before. Changing the final prompt would not have helped."
        figures={<TraceFigure />}
      >
        <p>
          Read transcripts even when the score is good. Sometimes the agent passes by a trick, and
          sometimes it fails because the grader is unfair.
        </p>
        <p>
          Tools for this record each model and tool call with its input, output, duration and
          tokens. Many use OpenTelemetry, so traces can go into the monitoring you already have.
        </p>
        <Sources
          sources={[
            {
              title: 'Demystifying evals for AI agents',
              publisher: 'Anthropic',
              date: 'Jan 2026',
              href: 'https://anthropic.com/engineering/demystifying-evals-for-ai-agents',
            },
            {
              title: 'τ-bench: a benchmark for tool-agent-user interaction',
              publisher: 'Sierra',
              date: 'Jun 2024',
              href: 'https://arxiv.org/abs/2406.12045',
            },
            {
              title: 'How we built our multi-agent research system',
              publisher: 'Anthropic',
              date: 'Jun 2025',
              href: 'https://www.anthropic.com/engineering/multi-agent-research-system',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
