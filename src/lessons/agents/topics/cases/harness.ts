import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: an agent builds a booking site for a campsite. */
export const CASES = cases({
  walls: {
    who: 'Three jobs around a campsite’s booking site',
    story: 'An agent builds the site. How closed the room has to be depends on whose code runs in it.',
    steps: [
      ['The developer’s own scripts', 'A few rules on the laptop are enough: only this folder, only these addresses.'],
      ['The nightly build', 'It runs in a container on the company’s server and is thrown away in the morning.'],
      ['Guests upload their own widgets', 'Nobody knows what is in them. Each one gets a small virtual machine of its own.'],
    ],
  },
  crash: {
    who: 'The computer restarts at 3 in the morning',
    story: 'The agent was just sending the invoices for May, 212 of them.',
    steps: [
      ['Invoice 140', 'This is what the last saved state says.'],
      ['Yes, “send invoice 141”', 'The request was saved, but no result.'],
      ['Ask the mail service', 'It was sent at 2:59. So the agent goes on with 142, and nobody gets an invoice twice.'],
    ],
  },
  moments: {
    who: 'Three small programs for the campsite’s agent',
    story: 'Together they have 40 lines, and none of them is mentioned in the prompt.',
    steps: [
      ['Before: hands off the price list', 'Any change to prices.json is refused.'],
      ['After: tidy up', 'Each saved file is formatted. The model does not spend a single token on it.'],
      ['At the end: book a pitch', 'A script books pitch 17 and cancels it again. If that fails, the agent is not finished.'],
    ],
  },
  thorough: {
    who: 'Is the calendar for the campsite finished?',
    story: 'The agent says yes. Four checks follow, and the cheapest one comes first.',
    steps: [
      ['4 seconds', 'A date is used as if it were a text. Repaired.'],
      ['2 minutes', '31 of 32 tests pass. Leap years do not work yet.'],
      ['10 minutes', 'A second agent uses the page like a guest, and finds that you can leave before you arrive.'],
      ['The owner of the campsite', '“And where do I enter the dog?” No test could have known that.'],
    ],
  },
  limits: {
    who: 'Three nights that could have been expensive',
    story: 'The agent works while nobody is watching.',
    steps: [
      ['A loop, a slow page, an endless task', 'On Monday the same test 60 times, on Tuesday a page that never loads, on Wednesday “make everything nicer”.'],
      ['25 turns, 10 minutes, €5', 'Each night a different limit steps in. In the morning there is a short report instead of a bill for €300.'],
    ],
  },
  setup: {
    who: 'The first evening with the campsite’s site',
    story: 'After an hour there is still nothing to see on the screen. That is intended.',
    steps: [
      ['One session, one job', '“Prepare everything. Build nothing.”'],
      ['24 features, a script, a page of notes', '“Book a pitch”, “cancel”, “bring a dog”, and so on. The script starts the site with one command.'],
      ['Saved', 'From here, any session can begin, and any mistake can be undone.'],
    ],
  },
  session: {
    who: 'Session 9: guests can cancel',
    story: 'The agent knows nothing about sessions 1 to 8, except what they have written down.',
    steps: [
      ['“Next: cancelling. Careful: refunds only until 7 days before.”', 'This was the last line of session 8.'],
      ['The site starts, booking works', 'If it did not, this would be repaired first.'],
      ['The button and the rule', 'Only this one feature.'],
      ['A guest cancels 3 days before', 'The page says: “No refund possible.” 8 days before, the money comes back.'],
      ['Saved, ticked off, noted', '“Session 9: cancelling works. Next: dogs.”'],
    ],
  },
  reviewer: {
    who: 'The booking form is judged',
    story: 'Three questions: Can it be used on a phone? Is every mistake explained? Does it take less than a minute?',
    steps: [
      ['The builder', 'It is pleased with its form.'],
      ['The finished page', 'Only this is passed on, not the story of how it came about.'],
      ['The reviewer books', 'On a small screen, with a wrong date on purpose.'],
      ['Two problems', '“The keyboard covers the button. The error only says: invalid.” The second version passes.'],
    ],
  },
  spec: {
    who: '“Our guests should be able to book online”',
    story: 'This is all the owner of the campsite has said.',
    steps: [
      ['One sentence', 'On the phone, between two jobs.'],
      ['Questions nobody had asked', 'What about groups? What if it rains? Who gets a message?'],
      ['24 features, no online payment, five test bookings', 'The owner reads three pages, crosses out two things and adds the dog.'],
    ],
  },
  switchModel: {
    who: 'A new model for the campsite’s agent',
    story: 'It came out yesterday, and everybody says that it is better.',
    steps: [
      ['60 tasks from the last year', 'Run overnight.'],
      ['94% instead of 89%', 'And 20% cheaper, but a little slower. Two tasks that used to pass now fail.'],
      ['“DO NOT FORGET THE TESTS!!!” goes', 'The new model had started to write tests for everything, even for texts.'],
      ['First one campsite, then twelve', 'After a week without trouble.'],
    ],
  },
  onePart: {
    who: 'Does the agent still need its “planning step”?',
    story: 'It takes two minutes for each task, and was a great help a year ago.',
    steps: [
      ['With and without', 'Two versions that differ in only this one thing.'],
      ['250 runs each', '50 tasks, five times.'],
      ['91% and 90%', 'No real difference, so the step is switched off. For the 8 largest tasks it was 80% and 55%, so there it stays on.'],
    ],
  },
  inShort: {
    who: 'One of the 60 tasks',
    story: '“Guests should be able to book two pitches at once.”',
    steps: [
      ['The task and the goal', 'Afterwards, pitches 4 and 5 must be booked under one name.'],
      ['The agent builds it', 'In a fresh copy of the site.'],
      ['Three checks', 'Two pitches, one booking, and all the old tests still pass.'],
      ['4 of 5', 'In one run, the guest got two invoices.'],
    ],
  },
  vm: {
    who: 'A guest’s widget tries to break out',
    story: 'A harmless-looking weather widget contains a program that looks for passwords.',
    steps: [
      ['The program starts', 'It runs, because the widget is allowed to run.'],
      ['It takes over the small computer', 'Through a known bug in the kernel. There is nothing on it apart from the widget.'],
      ['Here it ends', 'From the inside, the edge looks like the edge of the world.'],
      ['Nothing has happened to the campsite', 'The small computer is deleted after 30 seconds, as always.'],
    ],
  },
})
