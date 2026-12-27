import type { Topic } from '.'
import { CASES } from './cases/teams'
import { Picture } from './Picture'

export const TEAMS: Record<string, Topic> = {
  'react-loop': {
    title: 'Think, act, observe',
    content: () => (
      <>
        <p>
          The model writes down a thought, picks an action, and reads the result before it thinks
          again. The name ReAct stands for reasoning and acting.
        </p>
        <pre className="payload">{`Thought      The test fails on line 14. I need the code.
Action       read_file("src/cart.ts")
Observation  function total(items) { ...
Thought      The discount is applied twice.
Action       edit_file(...)`}</pre>
        <p>
          Today’s models do the thinking part on their own before they call a tool. The loop is
          still the same.
        </p>
      </>
    ),
  },
  plan: {
    title: 'The plan',
    content: () => (
      <>
        <p>
          A short list of steps, written after looking around and before changing anything. Each
          step should be small enough to check.
        </p>
        <Picture
          title="How a good plan is made"
          example={CASES.goodPlan}
          rows={[
            [['Read only', 'model', 'lookup']],
            [['List the steps', 'model', 'todo-list']],
            [['Name what is\nnot included', 'model', 'plan-review']],
            [['Say how to check it', 'model', 'check']],
          ]}
        />
        <p>
          Many tools have a plan mode that blocks every changing tool until a person agrees. That
          makes the promise a rule.
        </p>
      </>
    ),
  },
  'plan-review': {
    title: 'A person reads the plan',
    content: () => (
      <>
        <p>
          The best minute you can spend. Look for a wrong assumption, a missing step, and anything
          you did not ask for.
        </p>
        <Picture
          title="What a mistake costs"
          example={CASES.mistake}
          rows={[
            [['In the plan:\none sentence', 'person', 'plan']],
            [['In the code:\na review', 'person', 'evaluator']],
            [['After release:\na bad day', 'world', 'real-failure']],
          ]}
        />
      </>
    ),
  },
  'todo-list': {
    title: 'The to-do list',
    content: () => (
      <>
        <p>
          The agent keeps it with a simple tool that does nothing but store the list. Writing it is
          what helps, since the goal and the open steps are at the end of the window again.
        </p>
        <pre className="payload">{`[x] Add a failing test
[x] Fix the discount
[ ] Run all tests      <- now
[ ] Update the changelog`}</pre>
        <p>
          It also shows the person where the agent is, which is a cheap and honest progress bar.
        </p>
      </>
    ),
  },
  subagent: {
    title: 'A worker',
    content: () => (
      <>
        <p>
          An agent loop with its own empty window, its own tools and one task. It sees only the
          brief and returns only its report. Its window is thrown away afterwards.
        </p>
        <Picture
          title="Much in, little out"
          example={CASES.worker}
          rows={[
            [['Brief, 200 tokens', 'data', 'orchestrator']],
            [['Own agent loop', 'model', 'agent-loop']],
            [['Reads 60,000 tokens', 'world', 'lookup']],
            [['Report, 1,500 tokens', 'data', 'tool-result']],
          ]}
        />
        <p>
          Give it only the tools it needs. A worker that searches does not need one that writes, and
          then it cannot break anything.
        </p>
      </>
    ),
  },
  orchestrator: {
    title: 'The lead',
    content: () => (
      <>
        <p>
          A model that splits the task, writes a brief for each worker, reads the reports and
          decides whether more work is needed. It does not do the research itself.
        </p>
        <Picture
          title="The lead’s job"
          example={CASES.leadJob}
          back="something is still missing"
          rows={[
            [['Split the question', 'model', 'plan']],
            [['Write the briefs', 'model', 'brief']],
            [['Workers run', 'model', 'subagent']],
            [['Compare the reports', 'model', 'tool-result']],
            [['Write one answer', 'model', 'reply']],
          ]}
        />
        <p>
          Give it a rule for size. Anthropic’s was one agent for a simple fact, two to four for a
          comparison, and more than ten only for complex research.
        </p>
      </>
    ),
  },
  handoff: {
    title: 'A handoff',
    content: () => (
      <>
        <p>
          The first agent passes the conversation on and leaves. The second one answers the customer
          directly. With a lead and workers, by contrast, the lead stays in charge.
        </p>
        <Picture
          title="It is only a tool call"
          example={CASES.toolCall}
          rows={[
            [['transfer_to_refunds()', 'model', 'tool-request']],
            [['Your code swaps prompt\nand tools', 'code', 'code']],
            [['Refund agent goes on', 'model', 'agent-loop']],
          ]}
        />
        <p>
          Allow the way back, and count the handoffs. Otherwise two agents can send a customer back
          and forth forever.
        </p>
      </>
    ),
  },
  a2a: {
    title: 'Agent2Agent (A2A)',
    content: () => (
      <>
        <p>
          An open protocol for agents of different owners. Each agent publishes a card at a known
          address that says what it can do and how to log in.
        </p>
        <Picture
          title="One task between two agents"
          example={CASES.partner}
          rows={[
            [['Read the agent card', 'code', 'agent-card']],
            [['Send a task', 'code', 'tool-request']],
            [['Their agent works,\nmaybe for hours', 'model', 'agent-loop']],
            [['Status updates', 'data', 'progress-log']],
            [['Result', 'data', 'untrusted']],
          ]}
        />
        <p>
          The answer comes from someone else’s system. Treat it like any text from the internet,
          even when it comes from a partner.
        </p>
      </>
    ),
  },
  'implicit-decision': {
    title: 'Decisions nobody wrote down',
    content: () => (
      <>
        <p>
          “Draw the background” does not mention colours, size or style. The worker picks something
          reasonable, and so does the other one, but not the same thing.
        </p>
        <Picture
          title="Reasonable alone, wrong together"
          example={CASES.alone}
          rows={[
            [
              ['“Draw the world”', 'model', 'subagent'],
              ['“Draw the bird”', 'model', 'subagent'],
            ],
            [
              ['Pixel art,\n16 colours', 'data', 'eval-outcome'],
              ['Smooth,\nmodern', 'data', 'eval-outcome'],
            ],
          ]}
        />
        <p>
          You can write more into the brief, but you will never think of everything. That is why
          tasks with many linked decisions belong to one agent.
        </p>
      </>
    ),
  },
  'single-writer': {
    title: 'One writer',
    content: () => (
      <>
        <p>
          All changes come from one agent that sees every decision made so far. Others help it to
          know more, and nobody else touches the result.
        </p>
        <Picture
          title="Many readers, one writer"
          example={CASES.oneWriter}
          rows={[
            [
              ['Search', 'model', 'subagent'],
              ['Plan', 'model', 'plan'],
              ['Research', 'model', 'subagent'],
            ],
            [['One agent writes', 'model', 'agent-loop']],
            [['Fresh reviewer', 'model', 'evaluator']],
          ]}
        />
      </>
    ),
  },
  brief: {
    title: 'The brief',
    content: () => (
      <>
        <p>
          The message the lead writes to a worker. The worker has no other source, so whatever is
          missing here is missing for good.
        </p>
        <pre className="payload">{`Goal     The 3 most common causes of chip
         shortages in cars, 2021 to 2023
Not you  Phones and policy, others cover those
Sources  Company reports, official statistics
Effort   10 to 15 searches, then stop
Return   At most 10 points, each with a link`}</pre>
      </>
    ),
  },
  'agent-card': {
    title: 'An agent card',
    content: () => (
      <>
        <p>
          A JSON file at a fixed address on the server. Your agent reads it to find out whether the
          other one can help, and how to reach it.
        </p>
        <pre className="payload">{`GET /.well-known/agent-card.json

{
  "name": "Travel booking agent",
  "description": "Finds and books flights.",
  "skills": [{ "id": "book-flight", ... }]
}`}</pre>
        <p>Cards can be signed. Check the signature, or anyone can pretend to be your bank.</p>
      </>
    ),
  },
}
