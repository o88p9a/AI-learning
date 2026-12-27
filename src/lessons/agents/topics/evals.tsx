import { CASES } from './cases/evals'
import type { Topic } from '.'
import { Picture } from './Picture'

export const EVALS: Record<string, Topic> = {
  'eval-task': {
    title: 'A task',
    content: () => (
      <>
        <p>
          The input for the agent and a definition of success. Everything a grader checks must be
          clear from the prompt. Otherwise the agent fails for something nobody told it.
        </p>
        <pre className="payload">{`prompt   Refund order 1042, it arrived damaged.
world    Order 1042: €49, delivered yesterday
         Order 1043: €20, same customer
success  exactly one refund, €49, for order 1042
         the customer got a reply`}</pre>
        <Picture
          title="Is it a good task?"
          example={CASES.goodTask}
          rows={[
            [['Two experts agree\non pass or fail', 'person', 'human-grader']],
            [['Your own solution passes', 'code', 'code-grader']],
            [['Doing nothing fails', 'code', 'code-grader']],
          ]}
        />
      </>
    ),
  },
  'eval-environment': {
    title: 'A fresh world',
    content: () => (
      <>
        <p>
          A test database, a folder or a container, created for one trial and deleted after it. If
          trials share a world, one can see the traces of another and score too well or too badly.
        </p>
        <Picture
          title="One world per trial"
          example={CASES.worlds}
          rows={[
            [['Starting state', 'data', 'eval-task']],
            [
              ['Copy 1', 'world', 'sandbox'],
              ['Copy 2', 'world', 'sandbox'],
              ['Copy 3', 'world', 'sandbox'],
            ],
            [
              ['Trial 1', 'model', 'eval-trial'],
              ['Trial 2', 'model', 'eval-trial'],
              ['Trial 3', 'model', 'eval-trial'],
            ],
          ]}
        />
        <p>
          Replace services you cannot copy, such as payments, with a stand-in that records what was
          asked of it. Let it fail sometimes too, because the real one does.
        </p>
      </>
    ),
  },
  'eval-trial': {
    title: 'A trial',
    content: () => (
      <>
        <p>
          One attempt at one task. The model picks tokens with some randomness, so the next attempt
          can take another path and end differently.
        </p>
        <Picture
          title="Same task, three trials"
          example={CASES.threeTrials}
          rows={[
            [['One task', 'data', 'eval-task']],
            [
              ['5 turns', 'model', 'agent-loop'],
              ['9 turns', 'model', 'agent-loop'],
              ['50 turns', 'model', 'turns'],
            ],
            [
              ['Pass', 'data', 'eval-outcome'],
              ['Pass', 'data', 'eval-outcome'],
              ['Fail', 'data', 'eval-outcome'],
            ],
          ]}
        />
        <p>
          Record cost and time as well. An agent that passes for €5 may be worse than one that
          passes for €0.10.
        </p>
      </>
    ),
  },
  'eval-outcome': {
    title: 'The outcome',
    content: () => (
      <>
        <p>
          The state of the world after the run: rows in a database, files on disk, emails sent. It
          is the only evidence that does not depend on what the agent says about itself.
        </p>
        <pre className="payload">{`-- what should have happened
SELECT * FROM refunds WHERE order_id = 1042;
-- and what should not
SELECT count(*) FROM refunds WHERE order_id <> 1042;`}</pre>
        <p>The second question is easy to forget, and it finds the more expensive mistakes.</p>
      </>
    ),
  },
  grader: {
    title: 'A grader',
    content: () => (
      <>
        <p>
          A check that looks at the evidence and gives a verdict. A task usually has several, each
          for one aspect, and they can be of different kinds.
        </p>
        <Picture
          title="Three kinds"
          example={CASES.kinds}
          rows={[
            [['Evidence', 'data', 'trace']],
            [
              ['Code\nexact', 'code', 'code-grader'],
              ['Model\njudgement', 'model', 'model-judge'],
              ['Person\nstandard', 'person', 'human-grader'],
            ],
          ]}
        />
        <p>
          Decide how they combine. Must all pass, or may the tone be a little off when the refund is
          right? A strict rule suits money, and a weighted one suits text.
        </p>
      </>
    ),
  },
  'pass-rate': {
    title: 'The pass rate',
    content: () => (
      <>
        <p>
          Passed trials divided by all trials. Small numbers mislead: 7 of 10 and 9 of 10 can come
          from the same agent on two different days.
        </p>
        <Picture
          title="Is the difference real?"
          example={CASES.luck}
          rows={[
            [
              ['Old: 70 of 100', 'data', 'eval-trial'],
              ['New: 74 of 100', 'data', 'eval-trial'],
            ],
            [['Could be luck', 'code', 'eval-trial']],
            [
              ['More trials', 'code', 'eval-trial'],
              ['Read transcripts', 'person', 'trace'],
            ],
          ]}
        />
        <p>
          With 100 trials, chance alone moves the number by several points. Look at each task as
          well as the average, since one that fell from 100 to 0 can hide behind five that improved.
        </p>
      </>
    ),
  },
  'code-grader': {
    title: 'A check in code',
    content: () => (
      <>
        <p>
          Compares, counts, runs tests or asks the database. It costs nothing and never changes its
          mind.
        </p>
        <pre className="payload">{`grade: (shop) =>
  shop.refunds.length === 1 &&
  shop.refunds[0].orderId === '1042' &&
  shop.refunds[0].cents === 4900`}</pre>
        <p>
          Its weakness is being too strict. Compare numbers as numbers and dates as dates, and check
          the state rather than the wording.
        </p>
      </>
    ),
  },
  rubric: {
    title: 'The rubric',
    content: () => (
      <>
        <p>
          The instructions for the judge. Describe what passes and what fails, with an example of
          each, and ask for one thing at a time.
        </p>
        <pre className="payload">{`Does the reply blame the customer?

pass    It does not say or imply that it is their fault.
fail    "You should have checked the size."
unknown The reply is not about a problem.

First give your reason, then the verdict.`}</pre>
        <p>
          If two people read the rubric and disagree about a case, the judge has no chance either.
        </p>
      </>
    ),
  },
  'model-judge': {
    title: 'A model as judge',
    content: () => (
      <>
        <p>
          It scales to thousands of texts, and it has habits. Judges tend to prefer long answers,
          their own style, and whichever option they read first.
        </p>
        <Picture
          title="Before you trust it"
          example={CASES.trustJudge}
          back="they disagree too often"
          rows={[
            [['Expert marks\n50 cases', 'person', 'human-grader']],
            [['Judge marks the same', 'model']],
            [['Compare', 'code', 'pass-rate']],
            [['Improve the rubric', 'person', 'rubric']],
          ]}
        />
        <p>
          Let it say “unknown”, and look at those cases yourself. They often show a gap in the
          rubric.
        </p>
      </>
    ),
  },
  'human-grader': {
    title: 'A person as judge',
    content: () => (
      <>
        <p>
          Experts decide what good means. Their time is scarce, so use it where it counts: for the
          first examples, for unclear cases, and for a regular sample.
        </p>
        <p>
          Let two of them mark the same cases without seeing each other’s verdicts. If they often
          disagree, the task is unclear, and no automatic judge can be better than that.
        </p>
      </>
    ),
  },
  'real-failure': {
    title: 'A real failure',
    content: () => (
      <>
        <p>
          The best source of tasks. It shows what users actually do, which is never what the team
          imagined.
        </p>
        <Picture
          title="From complaint to task"
          example={CASES.complaint}
          rows={[
            [['Complaint, thumbs down\nor a strange trace', 'person', 'trace']],
            [['Remove personal data', 'code', 'personal-data']],
            [['Rebuild the situation', 'code', 'eval-environment']],
            [['Say what should\nhave happened', 'person', 'eval-task']],
          ]}
        />
      </>
    ),
  },
  'capability-eval': {
    title: 'Capability tasks',
    content: () => (
      <>
        <p>
          Hard on purpose. They show the distance between what the agent does and what you want, and
          whether a new model closes it.
        </p>
        <p>
          When nearly all of them pass, they no longer tell you anything. Move them to the
          regression set and write harder ones.
        </p>
        <Picture
          title="A task grows up"
          example={CASES.growsUp}
          rows={[
            [['Fails', 'data', 'real-failure']],
            [['Passes sometimes', 'data', 'pass-rate']],
            [['Passes every time', 'data', 'regression-eval']],
          ]}
        />
      </>
    ),
  },
  'regression-eval': {
    title: 'Regression tasks',
    content: () => (
      <>
        <p>
          Things the agent can do and must keep doing. Run them on every change of prompt, tool or
          model, just like unit tests.
        </p>
        <Picture
          title="In your pipeline"
          example={CASES.pipeline}
          rows={[
            [['Prompt changed', 'code', 'improve']],
            [['Regression set', 'data']],
            [
              ['All pass:\nrelease', 'code', 'ship'],
              ['One drops:\nstop', 'code', 'trace'],
            ],
          ]}
        />
        <p>
          Agents vary, so do not block a release for one failed trial. Run the task five times and
          set a limit, for example four of five.
        </p>
      </>
    ),
  },
  improve: {
    title: 'What to change first',
    content: () => (
      <>
        <p>
          Read a few failed transcripts, sort the failures into groups, and fix the largest group.
          The cause is often a tool, not the prompt.
        </p>
        <Picture
          title="Cheap changes first"
          example={CASES.changes}
          rows={[
            [['Tool descriptions\nand results', 'code', 'tool-definition']],
            [['Prompt', 'code', 'system-prompt']],
            [['Checks and hooks', 'code', 'check']],
            [['Another model', 'model', 'new-model']],
          ]}
        />
        <p>Change one thing at a time, or you will not know which one helped.</p>
      </>
    ),
  },
  ship: {
    title: 'Release',
    content: () => (
      <>
        <p>
          Tests show that nothing you thought of is broken. For the rest, start with a small share
          of users and compare them with the others.
        </p>
        <Picture
          title="A careful release"
          example={CASES.release}
          rows={[
            [['Runs along, unseen', 'code', 'trace']],
            [['5% of users', 'person', 'real-failure']],
            [['Everyone', 'person', 'real-failure']],
          ]}
        />
        <p>
          Give prompt, tools and model one common version number. Then you can go back to the last
          good state in a minute.
        </p>
      </>
    ),
  },
  'personal-data': {
    title: 'Personal data in tests',
    content: () => (
      <>
        <p>
          Real conversations contain names, addresses and order numbers. Test sets are copied,
          shared and kept for years, so replace such details before you store a case.
        </p>
        <pre className="payload">{`before  Hi, Anna Berg here, order 88213 ...
after   Hi, [name] here, order 1042 ...`}</pre>
        <p>Keep what made the case hard, such as typos or a mix of languages.</p>
      </>
    ),
  },
}
