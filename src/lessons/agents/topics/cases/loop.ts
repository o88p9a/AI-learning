import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: a plumbing company’s agent that takes repairs and sends out plumbers. */
export const CASES = cases({
  personSteps: {
    who: 'A plumbing company and its booking agent',
    story: 'The agent takes repairs by chat, finds a free plumber and orders parts. One person in the office looks after it.',
    steps: [
      ['“Burst pipes first, everything else within a week”', 'The office manager sets this goal once.'],
      ['The plan for Monday', 'Twelve visits. The manager moves one, because this customer is hard of hearing and needs a call.'],
      ['A pump for €640', 'Parts of more than €200 need a yes.'],
      ['In the evening', 'Were all burst pipes visited today? Two minutes with the list.'],
    ],
  },
  modelCall: {
    who: 'What the model gets when a customer writes',
    story: '“Water is coming through the ceiling!!”',
    steps: [
      ['Rules, four tools, one message', 'The rules say what counts as an emergency. The tools include find_plumber.'],
      ['It reads everything at once', 'And finds: water, ceiling, exclamation marks. This is an emergency.'],
      ['Two things come back', '“Please turn off the main tap.” and a request for find_plumber(now).'],
    ],
  },
  turn: {
    who: 'One turn at the plumbing company',
    story: 'The model has just asked for a plumber near Mill Lane 3.',
    steps: [
      ['The chat so far', 'Six messages and the address.'],
      ['It asks for a tool', 'find_plumber("Mill Lane 3", "now").'],
      ['May it?', 'Looking for someone is always allowed.'],
      ['The calendar answers', '“Kim, 12 minutes away, free until 3 pm.”'],
      ['Into the conversation', 'Then it starts again, and now the model asks for book_visit.'],
    ],
  },
  loop: {
    who: 'The burst pipe, from start to finish',
    story: 'The loop turns three times until the customer has an appointment.',
    steps: [
      ['“Who is near?”', 'The first question the model has.'],
      ['find_plumber', 'Next time it will be book_visit.'],
      ['The code asks the calendar', 'With the company’s login, which the model never sees.'],
      ['“Kim, 12 minutes”', 'After the booking there is nothing left to ask, so the model writes: “Kim will be with you at 2:20.”'],
    ],
  },
  toolKinds: {
    who: 'The plumbing company’s four tools',
    story: 'Two of them can be tried as often as you like. The other two cannot.',
    steps: [
      ['One wish', 'The form is the same for all four.'],
      ['find_plumber and book_visit', 'Looking for Kim twice does no harm. Booking Kim twice would block an hour for nothing, so the code checks whether the visit exists.'],
      ['“Booked for 2:20”', 'Or: “Kim was booked by somebody else a moment ago.”'],
    ],
  },
  lookup: {
    who: 'A customer asks when the plumber is coming',
    story: '“When is my appointment? Number 7731.”',
    steps: [
      ['get_visit(7731)', 'The model copies the number from the message.'],
      ['Whose visit is it?', 'The login says customer 88, and so does visit 7731. For 7732, the answer would be “not found”.'],
      ['The calendar', 'It finds one row.'],
      ['Day, time, name, status', 'The plumber’s private phone number and the note “dog bites” stay in the database.'],
    ],
  },
  money: {
    who: 'The company refunds a call-out fee',
    story: 'The plumber was three hours late. The customer gets €60 back.',
    steps: [
      ['refund(visit 7731, €60)', 'The model has read the rule: over two hours late, no call-out fee.'],
      ['Up to €100 is fine', 'Above that, the office is asked.'],
      ['Not yet refunded', 'The office had already thought of paying it back, but had not done so.'],
      ['Paid once', 'The network breaks off, the code tries again, and the bank recognises the key “refund-7731”.'],
    ],
  },
  finished: {
    who: 'The agent says: “All visits for Monday are booked.”',
    story: 'There were twelve requests. The code counts before the office reads the message.',
    steps: [
      ['“Done!”', 'It sounds convincing.'],
      ['12 requests, 11 visits', 'One is missing: the bakery. Its calendar entry had failed without a word.'],
      ['Second try', 'The agent gets the missing number, books the bakery, and only now does the message go out.'],
    ],
  },
  stuck: {
    who: 'The parts supplier’s website is down',
    story: 'The agent wants to know whether a pump is in stock.',
    steps: [
      ['“Timeout”, three times', 'The same question, the same answer.'],
      ['The code adds a sentence', '“This has failed three times. Try another way.”'],
      ['Another supplier, or the office', 'The agent asks the second supplier. If that had failed as well, the office would have picked up the phone.'],
    ],
  },
})
