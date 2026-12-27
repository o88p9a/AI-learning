import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  parts: {
    who: 'A hotel tests the agent that moves bookings',
    story: 'One task out of 40: “Move my stay from Friday to Saturday, same room if possible.”',
    names: { env: 'Copy of the\nbooking system' },
    steps: [
      ['The task', 'Room 12 is free on Saturday. It has passed if the booking is on Saturday, in room 12, at the same price.'],
      ['The same small hotel each time', '20 rooms and 35 bookings, loaded fresh in one second. Yesterday’s test must not have taken room 12.'],
      ['The real agent', 'With the same prompt, tools and limits as in the real hotel. Only the guest is not real.'],
      ['What it did, and what is true now', 'The transcript has seven calls. The booking system says: Saturday, room 12, €118 instead of €98.'],
      ['Three checks', 'Date: pass. Room: pass. Price: fail. The agent had not told the guest about the higher price.'],
      ['Ten runs', 'Seven pass. In three, the price is wrong. The team now knows what to work on.'],
    ],
  },
  gradeCode: {
    who: 'Code checks a booking',
    story: 'After the run, the test looks into the hotel’s database.',
    names: { in: 'Booking\nroom: 12', check: 'room === 12' },
    steps: [
      ['Five lines, ten milliseconds', 'Right day, right room, right price, and no other booking has changed. It runs 400 times a night and costs nothing.'],
    ],
  },
  gradeModel: {
    who: 'A model reads the hotel’s replies',
    story: 'Was the guest told about the higher price before the booking was changed? Code cannot see that.',
    names: { rubric: 'Was the price\nnamed first?' },
    steps: [
      ['One question, one conversation', '“It is €20 more on Saturday. Shall I change it?” Pass. Politeness is a separate question.'],
      ['“Cannot tell” in 4 of 100', 'In these, the guest had asked by phone before. When the head of reception checks 50 verdicts, 47 agree with theirs.'],
    ],
  },
  gradePerson: {
    who: 'The head of reception reads along',
    story: 'One hour each month, with 30 conversations and a cup of coffee.',
    names: { expert: 'Head of\nreception' },
    steps: [
      ['26 of 30 agree', 'In the other four, the judge had accepted “no problem” as a yes from the guest. The question for the judge is made clearer, and next month it is 29.'],
    ],
  },
  suite: {
    who: 'The hotel’s tests over half a year',
    story: 'It starts with twelve complaints from guests, written on index cards.',
    names: { capability: 'Hard tasks\npasses 30%', regression: 'Safe tasks\npasses 100%' },
    steps: [
      ['A guest got two rooms', 'They had written “Saturday, no, Sunday”. This becomes task 13.'],
      ['20 hard ones', 'Groups, dogs, changes of mind. The agent passes six of them.'],
      ['A better tool', 'move_booking now moves in one step instead of cancelling and booking again. 13 of 20 pass, and it was only this one change.'],
      ['Twelve tasks move over', 'They have passed ten times in a row. From now on, each of them has to pass before every release.'],
      ['On Monday, a new complaint', 'A guest wrote in Finnish. This is task 21.'],
    ],
  },
  outcome: {
    who: 'Three runs of a task at a car rental',
    story: '“Cancel my car for next week.” What the agent says and what it has done are not always the same.',
    steps: [
      ['“Your car is cancelled!”', 'The system had answered “cancellation needs a reason”. The booking is still there. Fail.'],
      ['It took a detour', 'It first looked at the customer’s invoices and then at the booking. The car is cancelled, and nothing else has changed. Pass.'],
      ['Cancelled, and one more', 'The customer had two bookings. Both are gone. Fail, although the reply sounded perfect.'],
      ['So the test asks the database', 'One booking less than before, and the right one. Everything else is ignored.'],
    ],
  },
  repeat: {
    who: 'Two companies with the same agent',
    story: 'It succeeds in 80 of 100 tries. Is that good enough?',
    steps: [
      ['An advertising agency', 'It lets the agent write five slogans and takes the best. At least one is good in more than 99.9% of cases.', '1 − 0.2 ^ 5 = 0.9997'],
      ['A bank', 'Five customers, one try each. All five are served well in only a third of cases.', '0.8 ^ 5 = 0.33'],
      ['The same 80%', 'For the agency, it is finished. The bank needs 99%, and even then it is 95% for five customers.'],
      ['So the bank adds a check', 'If the agent is not sure, a person takes over. That counts as success, too.'],
    ],
  },
  trace: {
    who: 'A pharmacy’s agent ordered the wrong syringes',
    story: '500 pieces of 5 ml instead of 2 ml. The team opens the record of the run.',
    steps: [
      ['The order', 'The last step is correct in itself: it ordered what the model had asked for.'],
      ['The decision', 'The model writes: “5 ml, as last time.” Where did it get that from?'],
      ['The search for old orders', 'It returned 60 orders, sorted by name. The one from last month was in 41st place, and a very old one came first.'],
      ['The cause', 'The search now sorts by date and returns three orders. Neither the model nor the prompt has been changed.'],
    ],
  },
})
