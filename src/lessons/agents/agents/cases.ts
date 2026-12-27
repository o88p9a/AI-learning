import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  loop: {
    who: 'A travel company rebooks a cancelled flight',
    story: 'Storm in Oslo, 180 passengers. The company’s agent helps each of them in the app.',
    names: { person: 'Traveller', tool: 'Airline systems\nseats, bookings' },
    steps: [
      ['“My flight to Oslo is cancelled. I have to be there by 6 pm tomorrow.”', 'No word about which flights to look at, or how to change a booking.'],
      ['The model gets the task and four tools', 'It has never seen this traveller before, so everything it needs is in this one request.', 'tools: find_booking, search_flights,\n       change_booking, ask_person'],
      ['It asks for the booking', 'Without it, nobody knows from where they are flying.', 'find_booking({ traveller: "me" })'],
      ['The airline answers', 'The code fills in who “me” is, from the login. The model cannot look up anybody else.', 'Hamburg to Oslo, 1 adult, 1 bag, fare: Flex'],
      ['It searches, and searches again', 'The first search finds only flights after 6 pm. The model tries again with a stop in Copenhagen and finds one that lands at 2:40 pm.', 'search_flights Hamburg-Oslo  → 2 results, both late\nsearch_flights via Copenhagen → lands 14:40\nchange_booking … → confirmed'],
      ['“You land at 2:40 pm, with one stop.”', 'The new boarding pass is attached. It took five model calls and 40 seconds.'],
    ],
  },
  chatbot: {
    who: 'A dentist’s chat that can only talk',
    story: '“Can I still get an appointment this week?”',
    names: { person: 'Patient' },
    steps: [
      ['“Please call us on weekdays from 8 to 12.”', 'It knows the opening hours from its instructions. It cannot see the calendar, so it cannot say more.'],
    ],
  },
  workflow: {
    who: 'The dentist sends reminders with a workflow',
    story: 'Every evening, for all appointments of the next day. A patient replies: “sorry, cant make it, kid is ill”.',
    names: {
      person: 'Patient',
      lookup: 'Find appointment',
      model: 'Model decides:\ncancelling?',
      refund: 'Free the slot',
      reply: 'Confirm by SMS',
    },
    steps: [
      ['Always the same four steps', 'Find the appointment, read the reply, free the slot, confirm. 60 times each evening, for a few cents.'],
      ['“sorry, cant make it, kid is ill”', 'The model answers only “cancelled”. The rest is ordinary code.'],
      ['“can we do thursday instead”', 'There is no branch for that. The message goes to the reception, until somebody builds one.'],
    ],
  },
  agentKind: {
    who: 'The dentist’s assistant becomes an agent',
    story: '“can we do thursday instead, but not before 4, and with the same doctor”',
    names: { person: 'Patient', tool: 'Calendar,\npatient list' },
    steps: [
      ['It finds its own way', 'Thursday after 4 is full for this doctor. It looks at Friday as well, and asks: “Friday at 4:30?” Nobody had written that down.'],
      ['Limits in the code', 'It sees free slots, but no names of other patients. After ten steps it hands over to the reception.'],
      ['Three steps or nine', 'Some patients need one search, others five. A reminder costs a tenth of a cent, and a conversation like this about four cents.'],
    ],
  },
  stops: {
    who: 'One week with a parcel service’s agent',
    story: '10,000 runs. For each of them, the team records how it ended.',
    steps: [
      ['9,420: finished', 'In 60 of them the agent said “rebooked”, but nothing had changed. The team now checks the booking before the answer is sent.'],
      ['210: turn limit of 15', 'Mostly parcels with three addresses. They go to a person with a note on what has been tried.'],
      ['45: more than €0.50', 'A customer had pasted a whole contract, and it was sent along on every turn.'],
      ['130: the same call three times', 'The tracking service was down for an hour. The agent said so, instead of trying 15 times.'],
      ['195: a person', 'For refunds of more than €100. The run waits, sometimes overnight, and then goes on from there.'],
    ],
  },
  chain: {
    who: 'A museum writes texts for its audio guide',
    story: 'Three calls for each of 90 paintings: list the facts, write the text, translate it into Spanish.',
    names: { first: 'List the facts', gate: 'Five facts?', second: 'Write 90 seconds', third: 'In Spanish' },
    steps: [
      ['Facts, text, translation', 'Each call has one job. If the Spanish sounds stiff, only the third prompt is changed.'],
      ['Fewer than five facts? Stop', 'For eleven paintings the archive had only a title. Without this check, the model would have made up a story about each of them.'],
    ],
  },
  route: {
    who: 'An energy company sorts its messages',
    story: '20,000 a day, from “Thanks!” to “It smells of gas”.',
    names: { a: 'Bills\nprompt', b: 'Moving\nprompt', c: 'Simple\nquestion' },
    steps: [
      ['Bills, moving house, simple questions', 'Each prompt is one page long. Before, a single prompt of nine pages tried to cover everything. “Gas” is caught by a plain rule even before the router, and calls the emergency line.'],
      ['60% are simple', 'The small model answers them for a tenth of the price. In a test with 500 messages, the router was right 97 times out of 100.'],
    ],
  },
  parallel: {
    who: 'A publisher checks a cookery book',
    story: '140 recipes, and the printer needs the file tomorrow.',
    names: { split: 'Split one recipe', a: 'Amounts', b: 'Allergens', c: 'Steps' },
    steps: [
      ['Three checks at once', 'Do the amounts add up? Are all allergens listed? Is every ingredient used in a step? Each recipe takes 6 seconds instead of 15.'],
      ['Three votes on allergens', 'This check runs three times, because a mistake is dangerous. “Contains nuts?” gets yes, yes, no. The recipe is marked and read by a person.'],
    ],
  },
  orchestrate: {
    who: 'A town answers a journalist',
    story: '“What has the town done for cyclists since 2020, and what did it cost?”',
    names: { w1: 'Council\nminutes', w2: 'Budgets', w3: 'Press\nreleases' },
    steps: [
      ['The lead decides where to look', 'For this question it sends three workers. For the next one, about a playground, a single worker is enough.'],
      ['One answer with sources', '“14 km of new cycle paths, €6.2 million.” One worker had found 12 km, another 14. The lead looks up the date of both and takes the newer one.'],
    ],
  },
  evaluate: {
    who: 'A hearing aid maker rewrites its manual',
    story: 'The readers are over 70. A sentence should have at most 15 words, and there must be no technical terms.',
    steps: [
      ['Draft, criticism, draft', '“Initiate pairing mode” is sent back with a note: “Say which button to press.” The second draft says: “Hold the small button for three seconds.”'],
      ['Three questions, three rounds at most', 'Are all sentences short? No foreign words? Are all warnings still there? Most pages pass in the second round.'],
    ],
  },
  run: {
    who: 'The same agent, on a good day and on a bad day',
    story: 'A hotel’s agent moves bookings. Here are three runs from its log.',
    steps: [
      ['Three calls, done', 'Look up the booking, change the date, confirm. The model has read nine messages in total.'],
      ['One error on the way', '“Date must be in the future.” The guest had written “3 January” without a year. The agent tries again with 2027, and it works.'],
      ['The same call, eight times', 'The booking system is down. Without a limit, it would have gone on all night.'],
      ['The team’s conclusion', 'The limit goes from 30 to 8, and after two equal errors the agent says: “I can’t reach the system. A colleague will call you.”'],
    ],
  },
  decide: {
    who: 'A property company goes through four ideas',
    story: 'Everyone wants “an agent”. After four questions, one of the ideas really needs one.',
    steps: [
      ['Send rent reminders', 'The steps can be written down in advance. A workflow.'],
      ['Judge the state of a flat from photos', 'Nobody can check the result quickly. First, the company collects 200 cases that an expert has judged.'],
      ['Transfer deposits back', 'It cannot be undone. The agent prepares the transfer, and a person confirms it.'],
      ['Find out why a heating bill is too high', 'Every case is different, the numbers can be checked, and nothing breaks. This one gets an agent.'],
    ],
  },
})
