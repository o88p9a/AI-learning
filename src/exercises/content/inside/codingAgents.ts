import { CASES } from './cases/codingAgents'
import { evals, promptCache } from './shared'
import type { Inside } from './types'

export const insideCodingAgents: Record<string, Inside> = {
  api: {
    text: 'A run lasts longer than any connection, so starting it and watching it are separate.',
    title: 'Starting and watching a run',
    example: CASES.api,
    steps: [
      ['Create the run', 'POST /runs stores the task and returns an id at once.'],
      ['Follow it', 'The page reads events from the log: commands, results, messages.'],
      ['Reconnect', 'The browser says which event it saw last, and gets everything after it.'],
      ['Steer or stop', 'A new message or a stop is just another event, which the loop sees before its next step.'],
    ],
  },
  orchestrator: {
    text: 'The loop holds the credentials and the control. The sandbox holds the code. Nothing in the sandbox can reach the loop.',
    title: 'One step of the agent',
    example: CASES.orchestrator,
    steps: [
      ['Read the log', 'It is the complete state of the run.'],
      ['Ask the model', 'With the task, the latest summary and the recent steps.'],
      ['Record the request', '“About to run npm test” is saved before the command starts.'],
      [
        'Run it in the sandbox',
        'With a time limit, and with long output cut in the middle.',
        {
          text: 'The tools shape how well the agent works. A few clear ones do better than many overlapping ones.',
          title: 'The usual tools',
          example: CASES.tools,
          steps: [
            ['Search', 'Find text in files. Returns paths and lines, not whole files.'],
            ['Read', 'Part of a file, with line numbers.'],
            ['Edit', 'Replace one exact piece of text with another. If it isn’t found exactly once, say so, and the model tries again.'],
            ['Run', 'A shell command. The most powerful, and the reason for the sandbox.'],
          ],
        },
      ],
      ['Record the result', 'Then the next step can start, on this server or on another.'],
    ],
    loop: { from: 4, to: 1, label: 'Until the model has no more requests' },
  },
  model: {
    text: 'Each step sends the whole context. Caching keeps that affordable, as long as only the end changes.',
    title: 'What step 50 costs',
    example: CASES.model,
    steps: [
      ['The context', '12,000 tokens at the start and 49 × 1,500 since: 85,500.'],
      ['Without caching', '85,500 × $3 per million = 26 cents, for one step.'],
      ['With caching', '84,000 at a tenth of the price, and 1,500 new ones: 3 cents.', promptCache],
      ['What breaks it', 'Changing the tool list, or cleaning up an old message. Everything after the change is paid in full again.'],
    ],
  },
  sandbox: {
    text: 'Assume that the code in here is hostile. The question is what it can reach.',
    title: 'Container or virtual machine',
    example: CASES.sandbox,
    steps: [
      ['The process', 'npm test, running code from hundreds of packages.'],
      ['In a container', 'It talks directly to the host’s kernel, which has hundreds of entry points. One bug in any of them is a way out.'],
      ['In a micro VM', 'It talks to its own kernel. To get out, it must also break the small virtual machine monitor, which has very few entry points.'],
      ['After the run', 'The whole machine is deleted. Nothing is reused for another customer.'],
    ],
  },
  git: {
    text: 'The agent proposes, and people decide. The permissions should say the same.',
    title: 'From a change to a merge',
    example: CASES.git,
    steps: [
      ['Push a branch', 'Only to agent/run-812. The main branch is protected.'],
      ['Open the pull request', 'With what was done, what was tested, and what is uncertain.'],
      ['Run CI', 'Careful: CI often has secrets. Don’t let a changed workflow file run with them.'],
      ['A person merges', 'And comments go back to the agent as new events.'],
    ],
  },
  scheduler: {
    text: 'Fairness means taking turns between customers, not between tasks.',
    title: 'Who runs next',
    example: CASES.scheduler,
    steps: [
      ['A queue for each customer', 'One has 500 tasks waiting, and another has 2.'],
      ['Take turns', 'One from each, round and round. The second customer waits for one turn, not for 500.'],
      ['Cap each one', 'At most 20 at once, even when there is room.'],
      ['Watch the budget', 'Before each model call, compare what was spent with the limit. At 80%, tell the agent to finish.'],
    ],
  },
  proxy: {
    text: 'Stealing data takes two things: something secret, and a way to send it. The proxy removes both.',
    title: 'Two requests from the sandbox',
    example: CASES.proxy,
    steps: [
      ['To a known host', 'git push to github.com. The host is on the list.'],
      ['Add the token', 'The proxy puts the credential in the request. Inside the sandbox, there is only a placeholder.'],
      ['Check the target', 'Only this repository, and only this branch. Otherwise a stolen login to an allowed host would be enough.'],
      ['To an unknown host', 'Refused, with a message that says why. It is also logged, and that is often the first sign of an attack.'],
    ],
  },
  log: {
    text: 'The log only grows. Everything else can be rebuilt from it.',
    title: 'A crash at step 73',
    example: CASES.log,
    steps: [
      ['Request saved', '“Step 73: run the migration” is in the log.'],
      ['The server dies', 'While the command is running.'],
      ['Another takes over', 'It takes the lock and reads the log: step 73 was started, and there is no result.'],
      ['Tell the model', '“Interrupted. It may have run.” The model checks the state of the database before deciding.'],
    ],
  },
  compaction: {
    text: 'The summary replaces the history, so whatever is missing from it is gone for the agent.',
    title: 'Summarising at 100,000 tokens',
    example: CASES.compaction,
    steps: [
      ['Notice the limit', 'Count tokens before each call, and leave room for the summary itself.'],
      [
        'Write the summary',
        'The model writes it, following a fixed outline.',
        {
          text: 'A free-form summary tends to describe what happened. The agent needs to know how to go on.',
          title: 'What it must contain',
          example: CASES.summary,
          steps: [
            ['Goal and limits', 'What was asked, word for word, including what not to touch.'],
            ['State', 'Which files were changed, and which tests pass.'],
            ['Dead ends', 'What was tried and why it failed. Otherwise it will be tried again.'],
            ['Next step', 'What it was about to do.'],
          ],
        },
      ],
      ['Start fresh', 'Instructions, task and summary: about 18,000 tokens instead of 100,000.'],
      ['Read again as needed', 'File contents are not in the summary. The agent opens them when it needs them.'],
    ],
  },
  warm: {
    text: 'How many to keep ready depends on the busy minutes, not on the average.',
    title: 'Why eleven are not enough',
    example: CASES.warm,
    steps: [
      ['One is taken', 'Replacing it takes 90 seconds.'],
      ['Runs keep coming', 'On average, 11 start in those 90 seconds.'],
      ['Chance adds bumps', 'Almost half of the time it is more than that. About one time in fifteen, it is 17 or more.'],
      ['Keep the bumps covered', 'With 18 ready, 96% of runs start at once. With 20, 99%.'],
    ],
  },
  tests: {
    text: 'An agent that grades its own work tends to pass. So the grade comes from outside.',
    title: 'From “done” to done',
    example: CASES.tests,
    steps: [
      ['The agent says done', 'That is a claim, not a result.'],
      ['Run the tests', 'In a clean copy with only the final changes, so that leftovers can’t help.'],
      ['Look at test changes', 'Was a test deleted or weakened? Point it out in the pull request.'],
      ['Pass or go back', 'On failure, the output becomes the next message to the agent. After three rounds, hand over to a person.'],
    ],
    loop: { from: 3, to: 0, label: 'Failed' },
  },
  evals: {
    text: 'Your own closed issues are the best benchmark: real tasks, and tests that say whether they were solved.',
    title: 'Replaying one issue',
    example: CASES.evals,
    steps: [
      ['Go back in time', 'Check out the commit before the fix. Remove the later history, or the agent will find the answer.'],
      ['Run the agent', 'Several times, because results differ between runs.'],
      ['Apply the real tests', 'The ones that came with the original fix. The agent never sees them.'],
      ['Compare', 'Solved, cost and steps, for the old and the new version.', evals],
    ],
  },
  subagents: {
    text: 'Sub-agents help when the parts are independent, and the answer is much shorter than the reading.',
    title: 'Reading ten services at once',
    example: CASES.subagents,
    steps: [
      ['Split', 'The main agent writes ten small tasks. Each must stand alone, because the helper knows nothing else.'],
      ['Work in parallel', 'Each helper fills its own context with one service.'],
      ['Report back', 'A paragraph each. The main context stays small.'],
      ['Combine', 'Here conflicts show up. Ten helpers editing the same files would each make different decisions.'],
    ],
  },
}
