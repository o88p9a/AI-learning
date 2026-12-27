import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: an agency lets agents prepare a company’s anniversary party. */
export const CASES = cases({
  goodPlan: {
    who: 'An agent plans a company’s anniversary',
    story: '100 years, 300 guests, and six weeks to go.',
    steps: [
      ['It looks around', 'The guest list, last year’s party, three halls. Nothing is booked yet.'],
      ['Eight steps', 'Hall, food, invitations, music, speeches, and so on, each with a date.'],
      ['Not included', '“I will not plan any journeys for guests from abroad.” The boss reads this and says: “But that is what we need!”'],
      ['How do we know that it is done?', '“Food: a signed offer for 300 people, 40 of them vegetarian.”'],
    ],
  },
  mistake: {
    who: 'The wrong date',
    story: 'The company was founded on 12 June. The plan says 21 June.',
    steps: [
      ['In the plan', 'The boss changes two digits.'],
      ['After booking', 'The hall has to be changed, for a fee of €400.'],
      ['After the invitations', '300 people get a second letter, and 30 of them have already booked a train.'],
    ],
  },
  worker: {
    who: 'One worker looks for a hall',
    story: 'It is one of three workers, and does not know about the others.',
    steps: [
      ['Six lines', '“For 300 people, 12 June, at most €5,000, step-free, with a kitchen.”'],
      ['It works alone', 'Search, read, compare, discard.'],
      ['22 websites', 'All of this stays in its own window.'],
      ['Three halls in a table', 'Price, distance, phone number. The 22 websites are forgotten.'],
    ],
  },
  leadJob: {
    who: 'The lead prepares the evening’s speech about 100 years',
    story: '“What were the company’s most important moments?”',
    steps: [
      ['Three directions', 'The archive, the newspapers, and the memories of employees.'],
      ['Three briefs', '“At most five moments, each with a year and a source.”'],
      ['They set off', 'All at the same time, for about four minutes.'],
      ['Two do not agree', 'Was the fire in 1951 or in 1953? The lead sends one of them out again.'],
      ['Seven moments', 'In order, with sources. The fire was in 1953.'],
    ],
  },
  toolCall: {
    who: 'A guest writes to the party’s chat',
    story: '“I’m coming with my wife, and she uses a wheelchair.”',
    steps: [
      ['transfer_to_access()', 'The registration agent sees that this needs someone else.'],
      ['Other instructions, other tools', 'The chat stays the same. Now there is a plan of the hall, and the tool reserve_parking.'],
      ['“I’ve reserved a space by the entrance”', 'The guest has noticed nothing of the change.'],
    ],
  },
  partner: {
    who: 'The caterer has an agent of its own',
    story: 'The agency’s agent has never worked with it before.',
    steps: [
      ['“I make offers for events”', 'This is what the caterer’s card says, and how to log in.'],
      ['300 people, 40 vegetarian, 12 June', 'Sent as a task with a number.'],
      ['The caterer’s chef has to think', 'It takes until the next morning. How they work it out there remains their business.'],
      ['“Working”, “question”, “working”', 'The question: “With dessert?”'],
      ['€8,700', 'The offer also says “binding on receipt”. The agency’s agent does not accept anything, and passes it to a person.'],
    ],
  },
  alone: {
    who: 'Invitation and website, made by two agents',
    story: 'The brief for both was: “Festive, for the 100th anniversary.”',
    steps: [
      ['“Make the invitation” and “make the website”', 'At the same time, to save an hour.'],
      ['Gold on black, and balloons', 'Both are festive. Next to each other, they look like two different companies.'],
    ],
  },
  oneWriter: {
    who: 'The programme booklet',
    story: '16 pages, and everyone wants to contribute.',
    steps: [
      ['Three collect', 'One finds old photos, one plans the pages, and one asks for the titles of the speeches.'],
      ['One writes', 'So all 16 pages have one tone, and the boss’s name is spelled the same everywhere.'],
      ['Someone reads it with fresh eyes', '“The lunch break is on page 3 at 12:30 and on page 9 at 13:00.”'],
    ],
  },
})
