import { CASES } from './cases/loop'
import type { Topic } from '.'
import { Picture } from './Picture'

export const LOOP: Record<string, Topic> = {
  person: {
    title: 'The person',
    content: () => (
      <>
        <p>
          Sets the goal, answers questions and approves risky steps. For the model, a person’s words
          are one message among others, marked with the role “user”.
        </p>
        <p>
          The better the first message, the fewer turns it takes. Say what finished looks like, name
          the limits, and mention what you already know.
        </p>
        <Picture
          title="Where a person steps in"
          example={CASES.personSteps}
          rows={[
            [['Sets the goal', 'person', 'conversation']],
            [['Reads the plan', 'person', 'plan-review']],
            [['Approves risky calls', 'person', 'permission']],
            [['Checks the result', 'person', 'check']],
          ]}
        />
      </>
    ),
  },
  model: {
    title: 'The model',
    content: () => (
      <>
        <p>
          A language model reads all the text you send and writes a continuation, a token at a time.
          That is all it can do. It cannot open a file or remember yesterday.
        </p>
        <p>
          In an agent, the continuation is either an answer for the person or a request to use a
          tool. Between two calls the model keeps nothing, so your code sends everything again.
        </p>
        <Picture
          title="One model call"
          example={CASES.modelCall}
          rows={[
            [
              ['Instructions', 'code', 'system-prompt'],
              ['Tools', 'code', 'tool-definition'],
              ['Messages', 'data', 'conversation'],
            ],
            [['Model', 'model']],
            [
              ['Text', 'data', 'reply'],
              ['Tool request', 'data', 'tool-request'],
            ],
          ]}
        />
      </>
    ),
  },
  code: {
    title: 'Your code',
    content: () => (
      <>
        <p>
          The program around the model. It sends the messages, runs the tools the model asks for,
          appends the results, and decides when to stop. It also holds all keys and permissions.
        </p>
        <p>The model proposes, and your code disposes. Nothing happens unless your code does it.</p>
        <Picture
          title="What your code does in each turn"
          example={CASES.turn}
          back="the model asked for another tool"
          rows={[
            [['Send the messages', 'code', 'fit-context']],
            [['Model replies', 'model', 'model']],
            [['Check the request', 'code', 'permission']],
            [['Run the tool', 'world', 'tool']],
            [['Append the result', 'code', 'tool-result']],
          ]}
        />
      </>
    ),
  },
  'agent-loop': {
    title: 'The agent loop',
    content: () => (
      <>
        <p>
          Call the model, run the tools it asks for, add the results, and call it again. When it
          replies without a tool request, the work is done.
        </p>
        <pre className="payload">{`while (true) {
  const reply = await model(messages, tools)
  messages.push(reply)
  if (!reply.toolCalls.length) return reply.text
  for (const call of reply.toolCalls)
    messages.push(await run(call))
}`}</pre>
        <Picture
          title="The same as a picture"
          example={CASES.loop}
          back="until no tool is requested"
          rows={[
            [['Model', 'model', 'model']],
            [['Tool request', 'data', 'tool-request']],
            [['Your code runs it', 'code', 'code']],
            [['Tool result', 'data', 'tool-result']],
          ]}
        />
      </>
    ),
  },
  tool: {
    title: 'Tools',
    content: () => (
      <>
        <p>
          A tool is a function in your code that the model may ask for. Some look things up, such as
          a search. Others change something, such as a refund. The second kind needs more care.
        </p>
        <p>
          Return errors as text too. “Order 1042 not found, order numbers have six digits” lets the
          model correct itself, while an exception would end the run.
        </p>
        <Picture
          title="Two kinds of tools"
          example={CASES.toolKinds}
          rows={[
            [['Tool request', 'data', 'tool-request']],
            [
              ['Look up\nsafe to repeat', 'world', 'lookup'],
              ['Change\nneeds rules', 'world', 'refund'],
            ],
            [['Result for the model', 'data', 'tool-result']],
          ]}
        />
      </>
    ),
  },
  lookup: {
    title: 'A tool that only looks',
    content: () => (
      <>
        <p>
          It reads and changes nothing, so it can run without asking, run twice, or run next to
          other lookups at the same time.
        </p>
        <p>
          It still has two risks. It can return far too much text, and in an agent that serves many
          people it can return somebody else’s data. Check whose order it is in the tool.
        </p>
        <Picture
          title="A lookup, done well"
          example={CASES.lookup}
          rows={[
            [['get_order(1042)', 'data', 'tool-request']],
            [['Does it belong\nto this customer?', 'code', 'permission']],
            [['Database', 'world', 'api']],
            [['Four fields,\nnot forty', 'data', 'tool-result']],
          ]}
        />
      </>
    ),
  },
  refund: {
    title: 'A step that changes something',
    content: () => (
      <>
        <p>
          Money moves, so mistakes cost something. The limit of €100 sits in code, because a rule in
          the prompt can be forgotten or argued away.
        </p>
        <p>
          Give each refund a key, for example the order number. If the same request arrives twice,
          the payment service sees the key and pays only once.
        </p>
        <Picture
          title="Before money moves"
          example={CASES.money}
          rows={[
            [['Refund €49', 'data', 'tool-request']],
            [['Under the limit?', 'code', 'permission']],
            [['Already refunded?', 'code', 'retry-key']],
            [['Payment service', 'world', 'api']],
          ]}
        />
      </>
    ),
  },
  'retry-key': {
    title: 'A key that makes repeats safe',
    content: () => (
      <>
        <p>
          The network fails after the payment went through. Did it work? The agent cannot know, so
          it tries again. With an idempotency key, the second attempt returns the first result
          instead of paying again.
        </p>
        <pre className="payload">{`POST /refunds
Idempotency-Key: refund-order-1042
{ "amount": 4900 }`}</pre>
        <p>
          Build the key from the task, not from the attempt. A random key per attempt protects
          nothing.
        </p>
      </>
    ),
  },
  reply: {
    title: 'The reply',
    content: () => (
      <>
        <p>
          The text the person sees. It is also a claim: “I refunded €49” should follow from a tool
          result in this conversation, not from good intentions.
        </p>
        <p>
          In a workflow, a template can fill in the facts and the model only writes the friendly
          part around them. Then the amount cannot be wrong.
        </p>
      </>
    ),
  },
  'stop-check': {
    title: 'The check after every turn',
    content: () => (
      <>
        <p>
          The loop must be able to end for several reasons. Only one of them is success, so record
          which one it was and tell the person.
        </p>
        <pre className="payload">{`if (!reply.toolCalls.length) return end('done')
if (turn >= 50) return end('too many turns')
if (cost > 2.0) return end('over budget')
if (sameCall(3)) return end('stuck')`}</pre>
      </>
    ),
  },
  done: {
    title: 'The normal end',
    content: () => (
      <>
        <p>
          The model replies with text and asks for no tool. In the Claude API the stop reason is
          then end_turn.
        </p>
        <p>
          It means “the model thinks it is finished”, not “the work is correct”. If a check exists,
          such as a test suite, run it now and send failures back into the loop.
        </p>
        <Picture
          title="Finished, or not yet?"
          example={CASES.finished}
          back="something failed"
          rows={[
            [['Model says done', 'model', 'model']],
            [['Run the tests', 'code', 'check']],
            [['Return the answer', 'code', 'reply']],
          ]}
        />
      </>
    ),
  },
  turns: {
    title: 'A limit on turns',
    content: () => (
      <>
        <p>
          The simplest safety net. Look at how many turns successful runs need and set the limit at
          two or three times that number.
        </p>
        <p>
          Do not throw the work away when it is reached. Ask the model for one last message without
          tools: what is finished, what is missing, what to try next.
        </p>
      </>
    ),
  },
  budget: {
    title: 'A limit on time and money',
    content: () => (
      <>
        <p>
          Turns differ in price, because every turn sends the whole conversation again. The tenth
          turn can cost ten times the first. So count tokens as well as turns.
        </p>
        <p>
          Set a limit per run and one per user and day. The first stops an accident, the second
          stops abuse.
        </p>
      </>
    ),
  },
  stuck: {
    title: 'An agent that repeats itself',
    content: () => (
      <>
        <p>
          The model calls the same tool with the same input, gets the same error and tries again.
          Compare each call with the last ones. Three equal calls in a row are a clear sign.
        </p>
        <p>
          First tell the model: “This failed three times. Try another way.” If it goes on, stop and
          ask a person.
        </p>
        <Picture
          title="Three equal calls"
          example={CASES.stuck}
          rows={[
            [['Same call, same error', 'data', 'tool-error']],
            [['Point it out', 'code', 'tool-error']],
            [
              ['Tries another way', 'model', 'model'],
              ['Ask a person', 'person', 'person'],
            ],
          ]}
        />
      </>
    ),
  },
  'prompt-chain': {
    title: 'A chain of calls',
    content: () => (
      <>
        <p>
          Every call gets a short prompt with one job, and the output of one is the input of the
          next. You can test and improve each link on its own.
        </p>
        <p>
          The price is waiting time, because the calls run one after another. If a single call does
          the job well enough, use that.
        </p>
      </>
    ),
  },
  'chain-gate': {
    title: 'A gate between two calls',
    content: () => (
      <>
        <p>
          Plain code looks at the result before the next call uses it. Does the outline have at
          least three sections? Is it valid JSON? Is it under the word limit?
        </p>
        <p>
          When the check fails, try the step once more with the reason, then stop. A clear failure
          is better than a polished text built on a bad outline.
        </p>
      </>
    ),
  },
  routing: {
    title: 'Routing',
    content: () => (
      <>
        <p>
          One cheap call sorts the request into a category, and code picks the prompt, tools and
          model for it. Let the model choose from a fixed list so that the answer is always valid.
        </p>
        <pre className="payload">{`{ "type": "object",
  "properties": { "category": {
    "enum": ["refund", "technical", "question", "unclear"]
  } } }`}</pre>
        <p>Always include “unclear”. Without it, the router has to guess.</p>
      </>
    ),
  },
  'small-model': {
    title: 'A smaller model for easy work',
    content: () => (
      <>
        <p>
          Small models cost a fraction and answer sooner. For sorting, extracting or short answers,
          the difference in quality is often hard to notice.
        </p>
        <p>
          Test it with your own cases instead of trusting a benchmark. A wrong answer that needs a
          person afterwards is more expensive than the larger model.
        </p>
      </>
    ),
  },
  parallel: {
    title: 'Parallel calls',
    content: () => (
      <>
        <p>
          Your code starts several calls at once and waits for all of them. The parts must not
          depend on each other, because no call can see what the others do.
        </p>
        <pre className="payload">{`const findings = await Promise.all(
  ['security', 'speed', 'style']
    .map((topic) => review(diff, topic)))`}</pre>
        <p>
          Decide in advance what happens when one of them fails: go on without it, or try again.
        </p>
      </>
    ),
  },
}
