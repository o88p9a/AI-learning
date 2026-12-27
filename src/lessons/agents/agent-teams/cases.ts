import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  react: {
    who: 'An agent looks for a lost suitcase',
    story: 'An airline’s agent has only the tag number. Nobody could plan this in advance.',
    names: { act: 'Act\nask one airport' },
    steps: [
      ['Each answer decides the next question', 'Last scan: Madrid. Madrid says: loaded for Rome by mistake. Rome says: it is standing at belt 4. Three steps, and none of them could have been known before.'],
    ],
  },
  plan: {
    who: 'An agent moves a school’s files',
    story: '40,000 files from an old server into the cloud, during the holidays.',
    names: { person: 'IT teacher reads it' },
    steps: [
      ['It only looks at first', 'The plan has nine steps. Step 4 says: “Delete files older than ten years.”'],
      ['“Not the school reports!”', 'They must be kept for 50 years. It takes one minute to read the plan, and this line saves the archive.'],
      ['Nine lines, two ticked off', 'After each folder, the agent writes the list again. So it still knows after 200 steps that the reports are to stay.'],
      ['Step 6 is changed', 'The music room’s folder is ten times larger than expected. It is moved to the night, and the rest goes on.'],
    ],
  },
  lead: {
    who: 'A bike shop wants to sell cargo bikes',
    story: '“Is it worth it in our town?” The owner would like an answer by the evening.',
    names: { w1: 'Worker\nprices', w2: 'Worker\nrivals', w3: 'Worker\nsubsidies' },
    steps: [
      ['Three questions that do not depend on each other', 'What do the bikes cost? Who sells them nearby? Does the town pay a subsidy?'],
      ['Three half pages', 'Together, the workers have read 70 pages. The lead writes: “Yes. The next dealer is 40 km away, and the town pays €500 per bike until June.”'],
    ],
  },
  reviewer: {
    who: 'A letter to 4,000 tenants',
    story: 'One agent writes about the new heating bill. A second one gets the letter and nothing else.',
    names: { maker: 'Writer\ndrafts the letter' },
    arrows: { a: 'the letter' },
    steps: [
      ['“From when does this apply?”', 'The writer knew the date and had forgotten to mention it. The reviewer does not know it, and so notices at once. In the second round it also finds a wrong phone number.'],
    ],
  },
  handoff: {
    who: 'A bank’s chat passes a customer on',
    story: '“My card is gone, and what is the interest rate on savings?”',
    names: { refund: 'Card agent\ncan block cards' },
    steps: [
      ['First the card', 'The front desk sees that this is urgent and hands over the whole conversation, so the customer does not have to repeat anything. Only the card agent can block a card.'],
    ],
  },
  peers: {
    who: 'Your agent books a train through a railway’s agent',
    story: 'You have to be in Paris on Monday at 10.',
    names: { theirs: 'Railway’s agent', 'Travel company': 'Railway' },
    steps: [
      ['“Find a seat to Paris, arrival before 9:30”', 'The railway’s card says: “I search and book trains.” Your agent never learns how the railway looks for seats, and the railway does not see your calendar.'],
    ],
  },
  conflict: {
    who: 'Two agents plan one wedding party',
    story: '80 guests in a barn in July. One agent plans the food, and the other the decoration.',
    names: {
      lead: '“Plan our party in July”',
      one: 'Agent 1\nthe food',
      two: 'Agent 2\nthe decoration',
      mario: 'Buffet on one\nlong table',
      bird: 'Eight round tables,\nno space left',
      merge: 'Both do not fit in the barn',
    },
    steps: [
      ['Food and decoration', 'It sounds as if the two had nothing to do with each other.'],
      ['Both need the same space', 'One plans a buffet of eight metres. The other fills the whole barn with round tables. Neither knows.'],
      ['Found out by the caterer', 'Three days before the party. The tables are ordered, and changing them costs €300.'],
      ['One agent decides', 'Others may collect: prices of caterers, pictures of barns, what the weather was like. One of them writes the plan.'],
    ],
  },
  subagent: {
    who: 'An agent writes an offer and needs one number',
    story: 'A joinery’s agent is halfway through an offer for a kitchen. It has to know what a similar one cost last year. There are 20 old offers.',
    steps: [
      ['Reading them itself', '20 files of 3,000 tokens. Now 60,000 tokens of old kitchens are in the window, and stay there.'],
      ['Sending a subagent', '“Find offers for oak kitchens of 10 to 14 m², and give me the prices.”'],
      ['It comes back with three lines', '“€11,400, €12,900 and €10,800. The second one was with an island.” Its own window is thrown away.'],
      ['For a single file?', 'Then it is not worth it. Opening the file is quicker than explaining what to look for.'],
    ],
  },
  brief: {
    who: 'Two briefs for the same worker',
    story: 'A theatre looks for a sponsor. The lead agent sends out a worker.',
    steps: [
      ['“Find sponsors”', 'Back comes an essay about sponsoring in general, with a list of the world’s largest banks.'],
      ['The aim', '“Find ten companies within 50 km that have paid for culture since 2023.”'],
      ['The limits', '“No banks, another worker is doing those. Use annual reports and the local newspaper. At most 15 searches.”'],
      ['The form', '“One line each: company, what they paid for, link.” Now the lead gets a table that it can use at once.'],
    ],
  },
  timeline: {
    who: 'A magazine compares six cities',
    story: '“Where do students live best?” Rents, trains and jobs have to be found for each city. Each one takes 6 minutes.',
    steps: [
      ['One agent: 38 minutes', 'City after city, and then two minutes for the article.'],
      ['Three workers: 16 minutes', 'Two minutes to plan, two cities each, two minutes to put it together.'],
      ['Six workers: 10 minutes', 'Faster, at about 15 times the tokens of a chat.'],
      ['Four workers: 16 minutes', 'Just as slow as three, because two of them have nothing to do in the second round. The magazine takes three.'],
    ],
  },
})
