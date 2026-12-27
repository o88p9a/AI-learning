import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Compare, Diagram, Sequence } from '../diagram'
import { EXAMPLES } from '../examples'
import { Sources } from '../ui'
import { CASES } from './cases'
import { CALL, CALL_LANES, CODE_MODE, PIPELINE, PIPELINE_STEPS } from './diagrams'
import { ErrorPlayground, ParallelFigure, ToolBudget, ToolDesigner } from './figures'
import { QUESTIONS } from './questions'

export default function AgentTools() {
  return (
    <LessonPage
      id="agent-tools"
      hero={
        <p>
          A model can only produce text. It still books flights and edits files, because some of
          that text is a request, and your code decides what to do with it.
        </p>
      }
      tldr="You describe functions to the model. When it wants one, it replies with a name and arguments instead of an answer. Your code runs the function and sends the result back."
      example="“Where is order 1042?” becomes get_order({ order_id: “1042” }). Your code calls the shop, and the model turns the result into a sentence."
      questions={QUESTIONS}
    >
      <Section
        id="contract"
        tldr="A tool call is a message, not an action. The model fills in a form, and your code decides whether to act on it."
        example="It is like a waiter with an order slip. The guest writes what they want, and the kitchen does the cooking."
        figures={
          <Sequence title="One tool call from start to finish" example={CASES.call} lanes={CALL_LANES} messages={CALL} />
        }
      >
        <p>
          Models are trained to produce these requests in a fixed format, and the API returns them
          as structured data. You never have to search the text for commands.
        </p>
        <p>
          The payloads here follow Anthropic’s API. Other providers use different field names for
          the same exchange.
        </p>
        <p>
          Some tools, such as web search, can run on the provider’s servers. Then the provider does
          the middle part, and you only read the result.
        </p>
      </Section>

      <Section
        id="definition"
        tldr="The model chooses tools by reading their names, descriptions and fields. Write them as you would for a new colleague."
        example="“process(amount)” leaves everything open. “refund_order(order_id, amount_eur)” answers most questions by itself."
        figures={<ToolDesigner />}
      >
        <p>
          Definitions are part of the prompt, so every word steers the model. Anthropic reports that
          small changes to descriptions gave large improvements on a coding benchmark.
        </p>
        <p>
          Make mistakes impossible where you can. Their coding agent kept getting lost with relative
          file paths, so the tool now accepts only absolute ones.
        </p>
      </Section>

      <Section
        id="errors"
        tldr="A model can recover from an error if the message says what to change. Return errors as results, and never let them crash the loop."
        example="“reason must be one of: damaged, late, wrong item” is fixed on the next try. “Error 400” starts a guessing game."
        figures={
          <>
            <Diagram
              title="What your code does with a request" example={CASES.pipeline}
              spec={PIPELINE}
              steps={PIPELINE_STEPS}
            />
            <ErrorPlayground />
            <CodeExample title="Run a tool safely" samples={EXAMPLES.tools} />
          </>
        }
      >
        <p>
          Check the input even when the API promises that it fits the schema. The schema knows that
          the amount is a number. Only you know that it may not exceed what was paid.
        </p>
        <p>
          Make tools that change something safe to repeat. If a refund times out, the model may ask
          again, so give each refund a key that lets your API recognise a duplicate.
        </p>
      </Section>

      <Section
        id="parallel"
        tldr="A model can ask for several tools in one reply. Run independent ones at the same time and return all results together."
        example="To answer “can I still return this?”, it can look up the order, the parcel and the customer in one go."
        figures={<ParallelFigure />}
      >
        <p>
          The larger saving is in model calls. Three lookups in one turn need two calls to the model
          instead of four.
        </p>
        <p>
          Run lookups in parallel and changes one after another. Two edits to the same file at the
          same moment will overwrite each other.
        </p>
      </Section>

      <Section
        id="many"
        tldr="Every definition takes up space and is one more thing to confuse. Offer fewer, larger tools, or let the model search for the one it needs."
        example="Five connected services brought 58 tools and used about 55,000 tokens before anyone asked a question."
        figures={
          <>
            <ToolBudget />
            <Compare title="Who was over budget last quarter?" variants={CODE_MODE} />
            <Video
              id="8kMaTybvDUw"
              start={224}
              title="12-Factor Agents: Patterns of reliable LLM applications"
              author="Dex Horthy, HumanLayer, 17 min"
              why="Starts where the talk shows that a tool call is just JSON followed by ordinary code."
            />
          </>
        }
      >
        <p>
          With a search tool, the model starts with one tool that finds others. In Anthropic’s
          tests, one model’s accuracy with a large tool set rose from 49% to 74%.
        </p>
        <p>
          The other saving is in results. When a task needs many calls, the model can write a short
          program that makes them and returns only the answer.
        </p>
        <Sources
          sources={[
            {
              title: 'How tool use works',
              publisher: 'Claude docs',
              date: 'read Dec 2026',
              href: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works',
            },
            {
              title: 'Writing effective tools for agents',
              publisher: 'Anthropic',
              date: 'Sep 2025',
              href: 'https://anthropic.com/engineering/writing-tools-for-agents',
            },
            {
              title: 'Advanced tool use',
              publisher: 'Anthropic',
              date: 'Nov 2025',
              href: 'https://anthropic.com/engineering/advanced-tool-use',
            },
          ]}
        />
      </Section>
    </LessonPage>
  )
}
