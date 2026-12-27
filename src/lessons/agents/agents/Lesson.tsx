import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Compare, Diagram } from '../diagram'
import { EXAMPLES } from '../examples'
import { SortExercise, Sources } from '../ui'
import { KINDS, LOOP, LOOP_STEPS, PATTERNS, STOPS, STOPS_STEPS } from './diagrams'
import { DecisionWalk, RunSimulator } from './figures'
import { QUESTIONS } from './questions'

export default function Agents() {
  return (
    <LessonPage
      id="agents"
      hero={
        <>
          <p>
            A chatbot tells you how to fix something. An agent goes and fixes it, checks the result
            and tries again. The difference is a loop, and you can read all of it on this page.
          </p>
          <Diagram title="The agent loop" example={CASES.loop} spec={LOOP} steps={LOOP_STEPS} />
        </>
      }
      tldr="An agent is a language model that uses tools in a loop. It picks a step, your code runs it, and the model looks at the result before it picks the next one."
      example="Ask “why is the build red?” An agent reads the log, opens the failing file, changes a line, runs the tests again, and stops when they pass."
      questions={QUESTIONS}
    >
      <Section
        id="spectrum"
        tldr="A chatbot only writes text. A workflow uses a model inside steps that you fixed in code. An agent lets the model choose the steps."
        example="For a broken order, the chatbot explains the refund policy, the workflow runs your refund steps, and the agent works out what this case needs."
        figures={
          <>
            <Compare title="The same complaint, three systems" variants={KINDS} />
            <SortExercise
              title="Which one fits?"
              options={[
                { id: 'chatbot', name: 'Chatbot' },
                { id: 'workflow', name: 'Workflow' },
                { id: 'agent', name: 'Agent' },
              ]}
              items={[
                {
                  text: 'Explain a contract clause that the user pastes in.',
                  answer: 'chatbot',
                  why: 'All the information is in the prompt and nothing has to be done.',
                },
                {
                  text: 'Every night, summarise new support tickets and email the summary.',
                  answer: 'workflow',
                  why: 'The steps are the same every night, so code can run them.',
                },
                {
                  text: 'Find out why checkout got slower last week.',
                  answer: 'agent',
                  why: 'Each finding decides what to look at next. You cannot draw that path in advance.',
                },
                {
                  text: 'Read a CV and fill in twelve fields in the HR system.',
                  answer: 'workflow',
                  why: 'Read, extract, validate, save. Only one step needs a model.',
                },
                {
                  text: 'Update a library across a repository and fix whatever breaks.',
                  answer: 'agent',
                  why: 'Nobody knows what will break, and the tests show when it is done.',
                },
              ]}
            />
          </>
        }
      >
        <p>
          The question that separates them is who decides what happens next: the user, your code or
          the model.
        </p>
        <p>
          This is a scale, not three boxes. Many good products are workflows with one small agent
          inside a single step.
        </p>
      </Section>

      <Section
        id="run"
        tldr="A run is a growing list of messages. The model reads the whole list, adds a request, and your code adds the result."
        example="Three model calls and two tools are enough to refund an order. The list ends with six messages."
        figures={
          <>
            <RunSimulator />
            <CodeExample title="The whole loop" samples={EXAMPLES.loop} />
          </>
        }
      >
        <p>
          The model keeps nothing between calls. What looks like memory is your code sending the
          list again, longer each time.
        </p>
        <p>
          Try the failing tool. The error goes into the list like any other result, and the model
          corrects itself. That is the main thing a loop gives you that a single call cannot.
        </p>
        <p className="note">
          The simulator runs the TypeScript on this page. Its model follows a script, so you see the
          same run every time. A real one varies.
        </p>
      </Section>

      <Section
        id="stop"
        tldr="A model can loop forever or stop too early. Your code decides when a run is over."
        example="A tool keeps answering “try again”. Without a limit, the agent obeys until the budget is gone."
        figures={<Diagram title="Five ways a run ends" example={CASES.stops} spec={STOPS} steps={STOPS_STEPS} />}
      >
        <p>
          Only the first exit belongs to the model. The other four are plain code, and they work on
          the days when the model does not.
        </p>
        <p>Production agents usually need all five.</p>
      </Section>

      <Section
        id="patterns"
        tldr="Most tasks need less than an agent. Five simple patterns cover a lot of ground, and you can combine them."
        example="A support desk can route emails by type, then use a short chain for each type. No loop required."
        figures={
          <Compare
            title="Five workflow patterns"
            variants={PATTERNS}
            caption="The names follow Anthropic’s guide “Building effective agents”."
          />
        }
      >
        <p>
          Start with one good prompt. Add a pattern when you can measure that it helps, and move to
          an agent when the steps cannot be known in advance.
        </p>
        <p>
          In each diagram, blue is code you can test in the usual way. The more blue, the easier the
          system is to trust.
        </p>
      </Section>

      <Section
        id="when"
        tldr="Use an agent when the path is unknown, the result can be checked, mistakes can be undone, and the task is worth the cost."
        example="Fixing a bug passes all four: tests check it, git undoes it, and an engineer’s hour costs more than the tokens."
        figures={
          <>
            <DecisionWalk />
            <Video
              id="D7_ipDqhtwk"
              title="How We Build Effective Agents"
              author="Barry Zhang, Anthropic, 15 min"
              why="A short talk on when not to build an agent, how to keep it simple, and how to see the task the way the model does."
            />
          </>
        }
      >
        <p>
          The usual mistake is starting with the agent. Go through the questions in this order,
          because the first ones rule out the most work.
        </p>
        <Sources
          sources={[
            {
              title: 'Building effective agents',
              publisher: 'Anthropic',
              date: 'Dec 2024',
              href: 'https://www.anthropic.com/engineering/building-effective-agents',
            },
            {
              title: 'How we built our multi-agent research system',
              publisher: 'Anthropic',
              date: 'Jun 2025',
              href: 'https://www.anthropic.com/engineering/multi-agent-research-system',
            },
            {
              title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
              publisher: 'Yao et al.',
              date: 'Oct 2022',
              href: 'https://arxiv.org/abs/2210.03629',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
