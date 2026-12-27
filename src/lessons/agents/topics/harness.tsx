import { CASES } from './cases/harness'
import type { Topic } from '.'
import { Picture } from './Picture'

export const HARNESS: Record<string, Topic> = {
  sandbox: {
    title: 'The sandbox',
    content: () => (
      <>
        <p>
          A closed area in which commands run. The operating system limits which files they can see
          and which addresses they can reach, whatever the model asks for.
        </p>
        <Picture
          title="How strong should the wall be?"
          example={CASES.walls}
          rows={[
            [['Process rules\nyour own code', 'code', 'filesystem-isolation']],
            [['Container\nyour servers', 'code', 'container']],
            [['Virtual machine\ncode from strangers', 'code', 'virtual-machine']],
          ]}
        />
        <p>
          Stronger walls take longer to start. A small virtual machine such as Firecracker still
          starts in well under a second, so many hosted agents use one for each session.
        </p>
      </>
    ),
  },
  checkpoint: {
    title: 'Saved state',
    content: () => (
      <>
        <p>
          After each turn, store the conversation, the turn number and the money spent. After a
          crash you load it and go on. Git commits do the same for files.
        </p>
        <Picture
          title="After a crash"
          example={CASES.crash}
          rows={[
            [['Load the last state', 'code', 'files']],
            [['Was a tool running?', 'code', 'tool-request']],
            [
              ['No: next turn', 'code', 'agent-loop'],
              ['Yes: did it\nhappen?', 'world', 'retry-key'],
            ],
          ]}
        />
        <p>
          The dangerous moment is between running a tool and saving its result. Save the request
          before you run it, so that you know what to look for.
        </p>
      </>
    ),
  },
  hook: {
    title: 'A hook',
    content: () => (
      <>
        <p>
          Your own code that the harness runs at a fixed moment. The model does not decide whether
          it runs, and usually does not even know about it.
        </p>
        <Picture
          title="Three useful moments"
          example={CASES.moments}
          rows={[
            [['Before a tool\nblock or change it', 'code', 'permission']],
            [['After a tool\nformat, lint, log', 'code', 'tool-result']],
            [['Before the end\nrun the tests', 'code', 'check']],
          ]}
        />
        <pre className="payload">{`"PostToolUse": [{
  "matcher": "Edit|Write",
  "hooks": [{ "type": "command",
    "command": "npm run lint" }]
}]`}</pre>
        <p>
          This is a hook in Claude Code’s settings. Keep hooks fast, because they run many times.
        </p>
      </>
    ),
  },
  check: {
    title: 'A check on the work',
    content: () => (
      <>
        <p>
          Something other than the working model decides whether the result is right. The more it
          behaves like a real user or a compiler, the more it is worth.
        </p>
        <Picture
          title="From fast to thorough"
          example={CASES.thorough}
          back="with what was wrong"
          rows={[
            [['Types and linter\nseconds', 'code', 'hook']],
            [['Tests\nminutes', 'code', 'code-grader']],
            [['Use the app like\na person', 'model', 'evaluator']],
            [['Person looks at it', 'person', 'person']],
          ]}
        />
        <p>
          Watch for shortcuts. An agent under pressure to make tests pass sometimes edits the tests,
          so let a rule protect them.
        </p>
      </>
    ),
  },
  limits: {
    title: 'Limits',
    content: () => (
      <>
        <p>
          Hard borders that code enforces: turns, minutes, money, and how many agents may run at
          once. They turn an accident into a stopped run.
        </p>
        <Picture
          title="Which limit catches what"
          example={CASES.limits}
          rows={[
            [
              ['Loops', 'model', 'stuck'],
              ['Slow tools', 'world', 'tool'],
              ['Long runs', 'data', 'window'],
            ],
            [
              ['Turns', 'code', 'turns'],
              ['Minutes', 'code', 'budget'],
              ['Money', 'code', 'budget'],
            ],
          ]}
        />
        <p>Each tool needs its own time limit too, or one hanging request blocks the whole run.</p>
      </>
    ),
  },
  trace: {
    title: 'The trace',
    content: () => (
      <>
        <p>
          A record of the whole run: every model call and tool call with input, output, duration,
          tokens and result. Without it, you can only guess why an agent did something.
        </p>
        <pre className="payload">{`run 7f3                        20 s   €0.09
  model                         3 s   4,100 tokens
  get_order {"id":"1042"}       1 s   ok
  search_policy {"q":"refund"}  9 s   ok, 30,000 tokens
  model                         6 s   34,600 tokens`}</pre>
        <p>
          Traces contain what people wrote and what tools returned. Remove secrets, limit who can
          read them, and delete them after a set time.
        </p>
      </>
    ),
  },
  'setup-session': {
    title: 'The first session',
    content: () => (
      <>
        <p>
          It has a different prompt from all others: prepare the ground, and do not build anything
          yet. What it leaves behind is what every later session starts from.
        </p>
        <Picture
          title="What it leaves behind"
          example={CASES.setup}
          rows={[
            [['First session', 'model']],
            [
              ['Feature\nlist', 'data', 'feature-list'],
              ['Start\nscript', 'code', 'files'],
              ['Progress\nnotes', 'data', 'progress-log'],
            ],
            [['First commit', 'code', 'checkpoint']],
          ]}
        />
      </>
    ),
  },
  'feature-list': {
    title: 'The feature list',
    content: () => (
      <>
        <p>
          Every feature with a description, steps to test it, and one field that says whether it
          passes. All start as failing, so “finished” has a clear meaning.
        </p>
        <pre className="payload">{`{
  "description": "New chat opens an empty page",
  "steps": ["Open the app", "Click New chat",
            "Check that no messages are shown"],
  "passes": false
}`}</pre>
        <p>
          The agent may change only the last field. Anthropic chose JSON because the model was less
          likely to rewrite it than a Markdown list.
        </p>
      </>
    ),
  },
  'progress-log': {
    title: 'Progress notes',
    content: () => (
      <>
        <p>
          A short text for whoever comes next, together with the git history. What was done, what
          was tried and failed, and what is next.
        </p>
        <pre className="payload">{`Session 12
- Search works, committed as 4e1f0a
- Tried to cache results: stale after edits, removed
- Next: keyboard shortcuts`}</pre>
        <p>
          The failed attempts are the most valuable lines. The code does not show them, and without
          the note the next session would try them again.
        </p>
      </>
    ),
  },
  'work-session': {
    title: 'A working session',
    content: () => (
      <>
        <p>
          It starts with an empty window, so its first steps are always the same: read the notes,
          start the app, and check that yesterday’s work still runs. Then it takes one feature.
        </p>
        <Picture
          title="One session"
          example={CASES.session}
          rows={[
            [['Read notes and git log', 'model', 'progress-log']],
            [['Start the app, test it', 'code', 'check']],
            [['Build one feature', 'model', 'agent-loop']],
            [['Test it like a user', 'code', 'evaluator']],
            [['Commit and write notes', 'code', 'checkpoint']],
          ]}
        />
      </>
    ),
  },
  evaluator: {
    title: 'A separate reviewer',
    content: () => (
      <>
        <p>
          A second agent with its own window and one job: find problems. It sees the result and the
          criteria, but not the reasons of the agent that made it.
        </p>
        <Picture
          title="Write, judge, improve"
          example={CASES.reviewer}
          back="until it passes or the rounds run out"
          rows={[
            [['Maker', 'model', 'agent-loop']],
            [['The result', 'data', 'eval-outcome']],
            [['Reviewer', 'model']],
            [['List of problems', 'data', 'rubric']],
          ]}
        />
        <p>
          Out of the box, a reviewer is too kind. Give it clear criteria, examples of bad work, and
          tools to try the result instead of only reading it.
        </p>
      </>
    ),
  },
  planner: {
    title: 'The planner',
    content: () => (
      <>
        <p>
          It turns a short wish into a specification: who uses it, what they can do, and what is out
          of scope. It says what to build and leaves the how to the builder.
        </p>
        <Picture
          title="From wish to specification"
          example={CASES.spec}
          rows={[
            [['“A retro game maker”', 'person', 'person']],
            [['Planner', 'model']],
            [
              ['Features', 'data', 'feature-list'],
              ['Limits', 'data', 'plan'],
              ['How to test', 'data', 'eval-task'],
            ],
          ]}
        />
      </>
    ),
  },
  'new-model': {
    title: 'A new model',
    content: () => (
      <>
        <p>
          It may follow instructions more literally, need fewer reminders, or work longer without
          help. Old workarounds can then do harm, for example a prompt that shouts.
        </p>
        <Picture
          title="Switch without surprises"
          example={CASES.switchModel}
          rows={[
            [['Run your evals', 'code', 'evaluation']],
            [['Compare quality,\ncost and time', 'data', 'pass-rate']],
            [['Remove what is\nno longer needed', 'code', 'ablation']],
            [['Release to a few\nusers first', 'code', 'ship']],
          ]}
        />
      </>
    ),
  },
  ablation: {
    title: 'Remove one part and measure',
    content: () => (
      <>
        <p>
          Switch off a single part of the harness and run the same tasks. If the result stays the
          same, the part only costs time and money, so delete it.
        </p>
        <Picture
          title="One change at a time"
          example={CASES.onePart}
          rows={[
            [
              ['With the part', 'code', 'evaluation'],
              ['Without it', 'code', 'evaluation'],
            ],
            [
              ['50 tasks,\n5 trials', 'data', 'eval-trial'],
              ['50 tasks,\n5 trials', 'data', 'eval-trial'],
            ],
            [['Compare', 'code', 'pass-rate']],
          ]}
        />
        <p>The result holds for this model. Keep the switch and test again with the next one.</p>
      </>
    ),
  },
  evaluation: {
    title: 'Your evaluation',
    content: () => (
      <>
        <p>
          A set of tasks with checks that shows whether a change made the agent better or worse. It
          is what turns “it feels smarter” into a number.
        </p>
        <Picture
          title="Evaluation in short"
          example={CASES.inShort}
          back="for every task and trial"
          rows={[
            [['Task', 'data', 'eval-task']],
            [['Agent works on it', 'model', 'eval-trial']],
            [['Graders', 'code', 'grader']],
            [['Pass rate', 'data', 'pass-rate']],
          ]}
        />
      </>
    ),
  },
  container: {
    title: 'A container',
    content: () => (
      <>
        <p>
          A process with its own view of files and network, made with features of the Linux kernel.
          It starts quickly and is easy to throw away after a run.
        </p>
        <p>
          All containers share the kernel of the machine they run on. A bug in the kernel can open a
          way out, so containers alone are not meant for code from strangers.
        </p>
      </>
    ),
  },
  'virtual-machine': {
    title: 'A virtual machine',
    content: () => (
      <>
        <p>
          A whole computer in software, with its own kernel. An attacker would have to break out of
          the kernel first and out of the virtual hardware after that.
        </p>
        <Picture
          title="Walls between a command and your machine"
          example={CASES.vm}
          rows={[
            [['Command from the agent', 'model', 'agent-loop']],
            [['Kernel of the\nvirtual machine', 'code', 'container']],
            [['Virtual hardware', 'code']],
            [['Your machine', 'world', 'credentials']],
          ]}
        />
        <p>Even the best wall does not help if you place your keys inside it.</p>
      </>
    ),
  },
  timeout: {
    title: 'A time limit for each call',
    content: () => (
      <>
        <p>
          Services hang now and then. Stop waiting after a few seconds and tell the model what
          happened, so that it can go on with something else.
        </p>
        <pre className="payload">{`await fetch(url, { signal: AbortSignal.timeout(10_000) })

-> "The shop did not answer within 10 s.
    Try again later or go on without it."`}</pre>
        <p>
          A time limit does not tell you whether the work was done. For anything that changes data,
          look first and repeat second.
        </p>
      </>
    ),
  },
}
