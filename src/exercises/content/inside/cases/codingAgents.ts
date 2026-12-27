import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: an agent repairs the timetable app of a railway. */
export const CASES = cases({
  api: {
    who: 'Lea gives the agent a task and goes to lunch',
    story: '“Trains after midnight are shown on the wrong day. Please fix this.”',
    steps: [
      ['run-812', 'The number is there after 80 milliseconds. The work has not even begun.'],
      ['The first commands', 'Lea watches as it searches for “midnight” and opens three files.'],
      ['Back from lunch', 'Her laptop was closed. The page asks for everything after event 41 and shows 96 more.'],
      ['“Please don’t touch the ticket shop”', 'She types this while it is working. It reads the sentence before its next step.'],
    ],
  },
  orchestrator: {
    who: 'Step 23 of run-812',
    story: 'The agent believes that it has found the error, and wants to run the tests.',
    steps: [
      ['22 steps so far', 'Seven searches, nine files read, two changes, four test runs.'],
      ['What next?', 'The model asks for “npm test timetable”.'],
      ['Written down first', '“Step 23: npm test timetable, started at 12:41:07.”'],
      ['In the sandbox', '38 seconds and 4,000 lines of output. The model gets the first 50 and the last 100.'],
      ['Two tests fail', 'This goes into the log, and step 24 can begin.'],
    ],
  },
  tools: {
    who: 'Four tools and one wrong date',
    story: 'How the agent finds and repairs the line.',
    steps: [
      ['“midnight”', '12 places in 5 files. One of them is called service-day.ts.'],
      ['Lines 30 to 60', 'It does not need the other 400 lines.'],
      ['One line', '“hour < 24” becomes “hour < 28”, because night trains belong to the day before. The text was there exactly once, so it worked.'],
      ['npm test', 'Now 214 of 214 tests pass.'],
    ],
  },
  model: {
    who: 'What does step 50 of run-812 cost?',
    story: 'It is just “run the tests again”.',
    steps: [
      ['85,500 tokens', 'Lea’s task, the rules, and everything from 49 steps.'],
      ['26 cents', 'If everything is read afresh. The answer has only 12 words.'],
      ['3 cents', 'Almost everything comes from the cache.'],
      ['One small change', 'Someone adds the current time to the first line. Every step costs 26 cents again, and it takes two days until anyone notices.'],
    ],
  },
  sandbox: {
    who: 'A package with a surprise',
    story: 'The timetable app uses 900 packages. One of them was taken over by strangers yesterday.',
    steps: [
      ['npm test', 'It also starts the package, and the package looks around.'],
      ['In a container', 'It finds an old gap in the kernel. Now it is on the host, next to the runs of other customers.'],
      ['In a small virtual machine', 'It finds the same gap, but this is only its own little kernel. It gets no further.'],
      ['12 minutes later', 'The run is over, and the machine is deleted together with the package.'],
    ],
  },
  git: {
    who: 'The repair comes to Lea',
    story: 'The agent is done. But it is not allowed to change the app itself.',
    steps: [
      ['A branch', 'agent/run-812. A push to main would have been refused.'],
      ['The description', '“Night trains now belong to the day before. Tested: 214 tests. Uncertain: the night when the clocks change.”'],
      ['The checks run', 'Without the key for the app store, because no person has looked at the change yet.'],
      ['Lea reads it', '“Good question about the clocks. Please add a test.” The agent goes on, and she merges in the evening.'],
    ],
  },
  scheduler: {
    who: 'The railway and a large bank',
    story: 'Monday, 9 a.m. The bank starts 500 tasks at once. Lea starts one.',
    steps: [
      ['Two queues', '500 tasks in one, a single task in the other.'],
      ['One each', 'Lea’s task is second. In one common queue it would have been number 501.'],
      ['20 for the bank', 'The other 480 wait, so there is room for others.'],
      ['$8 of $10', 'One of the bank’s tasks is going round in circles. It is told: “Finish what you have and report.”'],
    ],
  },
  proxy: {
    who: 'The strange package wants to send something home',
    story: 'It is sitting in the sandbox of run-812 and has found the app’s code.',
    steps: [
      ['An ordinary request', 'The agent pushes its branch to github.com.'],
      ['The real key', 'It is added on the way. In the sandbox, there is only the word “PLACEHOLDER”.'],
      ['Right place?', 'Yes: the railway’s repository, and the branch agent/run-812.'],
      ['The package tries', 'It wants to send the code to files.example. This is refused, and at 12:44 someone on the security team gets a message.'],
    ],
  },
  log: {
    who: 'The server fails during a change to the database',
    story: 'The agent is adding the column “service_day” to the timetable.',
    steps: [
      ['12:52:10', '“Step 73: add column service_day” is written down.'],
      ['12:52:11', 'The server is gone.'],
      ['12:52:40', 'Another server takes over run-812. It finds step 73, but no result.'],
      ['Is the column there?', 'The agent looks first. It is, so it goes straight on. A second attempt would have failed.'],
    ],
  },
  compaction: {
    who: 'Run-812 is getting too long',
    story: 'After 60 steps, the conversation has 100,000 tokens.',
    steps: [
      ['Almost full', 'The limit is close, but there is still room for the summary.'],
      ['One page', 'Lea’s task, three changed files, two dead ends, and the next step.'],
      ['18,000 tokens', 'Step 61 begins with this. All 60 steps are still in the log, but the model no longer sees them.'],
      ['It opens service-day.ts again', 'The summary names the file, but does not contain it. Reading it again costs little.'],
    ],
  },
  summary: {
    who: 'The one page about run-812',
    story: 'This is what the agent knows from now on.',
    steps: [
      ['The task', '“Trains after midnight are shown on the wrong day. Please fix this. Please don’t touch the ticket shop.”'],
      ['Where it stands', 'service-day.ts, board.ts and one test have changed. 212 of 214 tests pass.'],
      ['What did not work', '“Changing the time zone of the server: breaks the arrivals from abroad.”'],
      ['What comes next', '“Look at the two failing tests, both about the night when the clocks change.”'],
    ],
  },
  warm: {
    who: 'Monday, 9 a.m., at the agents’ platform',
    story: 'All over the world, people open their laptops. How many sandboxes have to be ready?',
    steps: [
      ['Lea takes one', 'A new one is being prepared and will be ready in 90 seconds.'],
      ['11 more come', 'That is the average for 90 seconds.'],
      ['At 9:02 there are 16', 'Pure chance. With 11 ready, five people would now be waiting.'],
      ['With 18 ready', 'All 16 start at once. Two are left over, and the next ones are on their way.'],
    ],
  },
  tests: {
    who: '“Night trains are fixed”, says the agent',
    story: 'Is that true?',
    steps: [
      ['A claim', 'It sounds certain. It sounded just as certain in the first round.'],
      ['A clean copy', 'There two tests fail. In its own sandbox they had passed, because an old file was still there.'],
      ['And the tests themselves?', 'It has changed one: “wrong day” had become “any day”. This is pointed out to Lea.'],
      ['Back to work', 'It gets the output of the two tests as its next message. In the second round everything passes.'],
    ],
  },
  evals: {
    who: 'Can the new version repair the night trains too?',
    story: 'Lea’s task has been solved for a month. Now it becomes an exam question.',
    steps: [
      ['A month back', 'The code as it was before the repair. The later commits are removed.'],
      ['Five attempts', 'Three to twelve minutes each.'],
      ['The real tests', 'Four of the five attempts pass them. The old version managed two.'],
      ['200 such tasks', '61% solved instead of 54%, for 10 cents more per task. The team decides in favour of it.'],
    ],
  },
  subagents: {
    who: 'Where does the railway use the old date format?',
    story: 'Ten services, 3,000 files. For one agent, that would be too much to read.',
    steps: [
      ['Ten small tasks', '“Search the service ‘tickets’ for dates like 31.12.26. Report file, line and purpose.”'],
      ['All at the same time', 'Six minutes instead of an hour. Each one reads about 300 files.'],
      ['Ten paragraphs', '“tickets: four places, all of them in the PDF.” The files themselves are not passed on.'],
      ['One list', '27 places. A single agent then changes them, so that they all look the same.'],
    ],
  },
})
