import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  fit: {
    who: 'An agent reads 60 contracts',
    story: 'A company moves offices and wants to know which contracts name the old address. Each contract has about 6,000 tokens, and the window holds 200,000.',
    steps: [
      ['Contracts 1 to 24', 'There is plenty of space, so nothing happens.'],
      ['At contract 25: 161,000 tokens', 'The full texts of the first 22 are cleared. What stays is one line each, such as “14: address in § 2”. The window is down to 30,000.'],
      ['A long discussion about contract 48', 'Now clearing is not enough. One page remains: the goal, the 19 contracts found so far, and “leave out rental contracts”, which the person had said at the start.'],
    ],
  },
  upfront: {
    who: 'A call centre gives the agent everything',
    story: 'An internet provider pastes its complete handbook into the prompt.',
    names: { docs: '380 pages\nof handbook' },
    steps: [
      ['190,000 tokens for “What is the Wi-Fi password?”', 'The answer is on page 212. It takes nine seconds, and one time in six it comes from a page about another router.'],
    ],
  },
  jit: {
    who: 'The same call centre with a table of contents',
    story: '“The red light on my router is blinking.”',
    names: { index: '90 page titles\nin the prompt' },
    arrows: { b: '“red blinking”', c: '14 lines' },
    steps: [
      ['90 titles, 1,100 tokens', '“Router lights”, “Moving house”, “Bills”…'],
      ['“red blinking” finds 14 lines', 'Red and blinking means no signal. The agent reads one more page, about outages, and checks the customer’s street.'],
    ],
  },
  skill: {
    who: 'A law firm’s way of writing a deadline letter',
    story: 'A new employee needs a week to learn it. The agent gets a folder.',
    names: { meta: 'deadline-letter\n1 line', files: 'Template, holiday\ncalendar script' },
    steps: [
      ['One line', '“Use for letters that set a deadline.” It is always there, next to 30 others.'],
      ['Two pages', '“Set a deadline for the Miller case.” The agent now reads the rules: always name a date, never “within two weeks”.'],
      ['A script and a template', 'The script works out the next working day and knows the public holidays. The model only sees “Tuesday, 6 April 2027”.'],
    ],
  },
  memory: {
    who: 'An agent orders for a bakery',
    story: 'It places the bakery’s orders with the mill every week.',
    names: { learn: 'Learns: no delivery\nbefore 6 am', m2: 'Agent orders\nfor 6:30', 'Tuesday, a new and empty window': 'A week later, a new and empty window' },
    steps: [
      ['The delivery came at 5', 'Nobody was there, and the flour stood in the rain. The baker complains.'],
      ['One sentence with a date', '“Deliveries not before 6:00, said by the baker on 9 March 2026.”'],
      ['A week later', 'The code puts the bakery’s twelve notes at the start of the prompt.'],
      ['The order says 6:30', 'In summer the bakery opens earlier. The date on the note shows that it is worth asking again.'],
    ],
  },
  window: {
    who: 'What fills the window of a travel agent',
    story: 'An agent has been planning a three-week journey through Japan for 35 turns. The team looks inside.',
    steps: [
      ['118,000 of 200,000 are full', 'Nobody had expected that, since the chat itself is only four pages long.'],
      ['Tool results: 81,000', 'Among them are 14 lists of hotels. Eleven are for cities that have long been decided.'],
      ['Tool definitions: 19,000', 'Including those for rental cars, which this customer does not want.'],
      ['The conversation: 11,000', 'This is what matters: no fish, two children, a wheelchair.'],
      ['After clearing: 46,000', 'Old lists go. The three wishes are now also in a note, so that no cleanup can lose them.'],
    ],
  },
  cost: {
    who: 'A tax adviser checks what a run costs',
    story: 'An agent reads receipts. It starts with 10,000 tokens and adds 2,000 with each of 30 turns.',
    steps: [
      ['The last request: 68,000 tokens', 'This is the length of the whole conversation at the end.'],
      ['Paid for: 1,170,000', 'Every turn sends everything before it again. That is 17 times the final length.', '30 × 10,000 + 2,000 × (0 + 1 + … + 29) = 1,170,000'],
      ['With caching: 195,200', 'The part that has been sent before costs a tenth, and the new part a quarter more than usual.'],
      ['Twice 15 turns', 'Two shorter runs send 720,000 instead of 1,170,000. So the adviser now starts a new run for each customer.'],
    ],
  },
  cache: {
    who: 'Why a chat suddenly costs four times as much',
    story: 'An insurer changes one line and gets a surprising bill at the end of the month.',
    steps: [
      ['The harmless line', '“Today is Tuesday, 3 March 2026, 14:07:31.” It stood at the very top of the system prompt.'],
      ['It is different every second', 'So nothing after it is ever found in the cache, not even the 20,000 tokens of rules.'],
      ['Moved to the end', 'The time now stands in the newest message. The cache works again from the next question on.'],
      ['A new tool on Friday', 'For all running conversations, everything is processed once more. The team now adds tools at night.'],
    ],
  },
  simulator: {
    who: 'An agent looks for the cause of an outage',
    story: 'It reads log files, 9,000 tokens at a time. After 19 steps, the first version stopped with a full window.',
    steps: [
      ['Clear old logs', 'It gets through 40 steps. Once it needs an old log again, and simply reads it a second time.'],
      ['Summarise', 'Also 40 steps. But “the clock on server 3 is one hour ahead” is missing from the summary, and the agent follows a wrong trail for ten minutes.'],
      ['Send subagents', 'One for each server. Each returns five lines, and the main window never holds more than 60,000 tokens.'],
      ['The mix', 'Subagents for reading, and a file with facts. “Clock on server 3” is the first line in it.'],
    ],
  },
})
