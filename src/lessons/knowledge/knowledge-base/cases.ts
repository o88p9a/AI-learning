import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  system: {
    who: 'A hotel group with 40 hotels',
    story: 'Receptionists answer guests’ questions at any hour. The rules are in emails, a wiki and one binder behind each desk.',
    names: {
      sources: 'Wiki, emails,\nbinders',
      assistant: 'Reception chat',
      owner: 'Heads of\nservice',
    },
    steps: [
      ['The answers exist already', 'Late check-out, lost keys, dogs in the room. They are spread over a wiki, 9,000 emails and 40 binders.'],
      ['The wiki and the mailbox are copied', 'Every ten minutes. The binders are scanned once and then retired.'],
      ['620 pages become 180', 'Seven versions of “Late check-out” become one. The head of front office decides which.', 'title:    Late check-out\nowner:    Head of front office\nchecked:  3 November\nreaders:  all staff'],
      ['180 pages, 950 passages', 'Built in two minutes, and built again whenever something changes.'],
      ['A guest wants to stay until two', 'The receptionist asks the chat while the guest is still at the desk.', 'Q  can guest stay til 2pm today\nA  Yes, for €25, if the room is not\n   booked until 16:00. [1]\n[1] Late check-out, checked 3 Nov'],
      ['“Where can guests charge an e-bike?”', 'Asked 17 times, and written down nowhere. The head of housekeeping adds three sentences to the wiki.'],
    ],
  },
  coverage: {
    who: 'The hotel group chooses its first source',
    story: 'Receptionists have written down 40 questions from one weekend. For each source, the team counts how many it answers.',
    steps: [
      ['The wiki: 21', 'It is also the easiest to connect, so it comes first.'],
      ['The emails: 6 more', 'They answer 19, but the wiki already covers 13 of them.'],
      ['The binders: 5 more', 'Fire doors, the old lift, the water main. Each hotel has its own.'],
      ['The shared drive: 0', '30,000 files, mostly photos and menus. It is left out, although it was the first idea.'],
      ['Eight without an answer', 'Nobody wrote it down. The list goes to the heads of service on Monday.'],
    ],
  },
  collect: {
    who: 'The hotel group collects 40 questions',
    story: 'One afternoon with two people from reception.',
    steps: [
      ['From the shift log', '“guest 214 wants late co, how much??” is kept as it is.'],
      ['Three new receptionists', 'One of them asks where the spare cots are. Everybody else has known that for years.'],
      ['The answer and its place', '“How do I refund a parking ticket?” took 25 minutes and two phone calls.'],
      ['Eight have no source', 'They are the first gaps.'],
      ['The list is kept', 'Three months later it is run again after every change, and has grown to 110.'],
    ],
  },
  pages: {
    who: 'A receptionist looks up the rule for dogs',
    story: '“guest with 2 dogs, ok?”',
    steps: [
      ['Three passages', '“Dogs in the room”, “Dogs in the restaurant”, “Cleaning fees”.'],
      ['The first one answers it', 'One dog per room, two in a suite.'],
      ['A link to the page', 'The receptionist opens it and shows it to the guest.'],
    ],
  },
  data: {
    who: 'The hotel director asks for a number',
    story: '“How many guests checked out late in November?”',
    steps: [
      ['“Late” is defined', 'After 11:00, and without guests who had booked it in advance.'],
      ['Two tables', '“stays” has the times, and “extras” shows who had booked late check-out.'],
      ['A similar question', 'Somebody had asked for early arrivals before. Its checked query is the model for this one.'],
      ['412', 'The query is shown next to the number.', "SELECT count(*) FROM stays s\nWHERE s.checkout_at::time > '11:00'\n  AND date_trunc('month', s.checkout_at) = '2026-11-01'\n  AND NOT EXISTS (SELECT 1 FROM extras e\n    WHERE e.stay_id = s.id AND e.type = 'late_checkout')"],
    ],
  },
  rules: {
    who: 'The hotel group sorts its rules',
    story: 'The first prompt had 60 rules. After this test, seven are left.',
    steps: [
      ['“No dogs in the spa”', 'It only matters when someone asks about dogs. It becomes part of a page.'],
      ['“Never give out a guest’s room number”', 'One line, and true for every question. It stays.'],
      ['“Discounts of at most 10%”', 'The booking system now refuses more than that. The sentence is no longer needed.'],
    ],
  },
  skills: {
    who: 'An agent prepares the monthly report',
    story: 'The hotel group has written down how its report is made: 14 steps, a template and a script.',
    steps: [
      ['One line is always there', '“monthly-report: use when someone asks for the report on occupancy and revenue.”'],
      ['“Do the November report”', 'It matches, and the agent loads the 14 steps.'],
      ['Step 9: the chart', 'Only now does the agent open the template and run the script. On all other days, they cost nothing.'],
    ],
  },
  links: {
    who: 'Which hotels are affected when a laundry closes?',
    story: 'No page has the answer. It follows from the supplier list, the contracts and the hotel directory.',
    steps: [
      ['The laundry', 'Washes for two linen services.'],
      ['Two linen services', 'One supplies the hotels on the coast, the other a group of small city hotels.'],
      ['Eleven hotels', 'Their managers get a message two weeks before the linen would have run out.'],
    ],
  },
  forms: {
    who: 'One day at reception, five kinds of questions',
    story: 'All of them are typed into the same chat window.',
    steps: [
      ['“What is the rule for dogs?”', 'A page, found by search.'],
      ['“Is room 312 free tomorrow?”', 'A query to the booking system. A page would be wrong by the evening.'],
      ['“Never give out room numbers”', 'A rule in every prompt. It also applies when nobody asks about it.'],
      ['“Prepare the monthly report”', 'Instructions for a task, loaded when needed.'],
      ['“Who repairs the lift in the harbour hotel?”', 'A link between things: hotel, lift, contract, company. It is in the maintenance system.'],
    ],
  },
  size: {
    who: 'Three stages of the hotel’s knowledge base',
    story: 'It started in one hotel and grew. The technology changed twice, and each time for a reason.',
    steps: [
      ['One hotel, 60 pages', '24,000 tokens. Everything goes into the prompt. It took two days to build.'],
      ['All hotels, 620 pages', '248,000 tokens no longer fit. The list of titles has 18,600, so the agent reads it and opens four pages.'],
      ['With suppliers, 9,000 pages', 'Even the list would have 270,000 tokens. Now a search index picks eight passages.'],
      ['What stayed', 'The pages, the owners and the 40 questions. Only the way to find a page was replaced.'],
    ],
  },
  whole: {
    who: 'The first hotel puts its 60 pages into the prompt',
    story: '24,000 tokens for each question sounds like a waste. The team does the sums.',
    steps: [
      ['The 60 pages first', 'In the same order each time.'],
      ['Kept by the provider', 'From the second question on, these 24,000 tokens cost a tenth, and the answer starts sooner.'],
      ['“guest lost key, what now”', 'Six new tokens or so at the end. It works because pages change once a week and everybody at the desk may read all of them.'],
    ],
  },
  firstVersion: {
    who: 'The hotel group’s first seven weeks',
    story: 'It starts with a single hotel and a single desk.',
    steps: [
      ['The reception in the harbour hotel', 'Nine people. The project lead stands next to them for two shifts.'],
      ['30 questions from the shift log', 'With the answers that the head of reception gave.'],
      ['The wiki, as one file', 'Exported on a Tuesday afternoon.'],
      ['20 pages, read aloud', 'Five are empty, and two give different prices for parking.'],
      ['18 of 30', 'Eight misses are the search’s fault, four are missing pages. After three days it is 25.'],
      ['Five receptionists use it', 'Nobody had thought of the most common question: “What’s the Wi-Fi password?”'],
      ['The connector, then the next hotel', 'After that come the emails, and the 30 questions have become 60.'],
    ],
  },
  willFind: {
    who: 'Twenty pages from the hotel’s wiki',
    story: 'Printed out and read by two people in one hour.',
    steps: [
      ['“Home | Rooms | Staff | Log out”', 'It stands at the top of all twenty.'],
      ['“Double Suite 12 18 25”', 'These are the parking fees. Which number belongs to which room is lost.'],
      ['Check-out at 11 and at 12', 'Both pages are called “Check-out”. One is from 2021.'],
      ['“Emergency plan”', 'A title, a photo of a poster, and not one word of text. This is the page that matters most.'],
    ],
  },
  buy: {
    who: 'The hotel group compares building and buying',
    story: 'Four months of work for two developers, or a service for €2,200 a month.',
    steps: [
      ['Connectors', 'The service has the wiki and the mailbox, but not the booking system. That one has to be built in either case.'],
      ['Permissions', 'In the trial, somebody who had left could still search for two days. The contract now says four hours.'],
      ['Search', 'Both find about the same. It is not what decides.'],
      ['Content', 'Seven versions of “Late check-out” are still seven versions in the service.'],
      ['The decision', 'They buy, and use the saved months for the pages. An export every night makes sure that they could leave.'],
    ],
  },
})
