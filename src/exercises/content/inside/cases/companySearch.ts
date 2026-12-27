import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: an engineering firm and its rules for business trips. */
export const CASES = cases({
  ui: {
    who: 'Jonas wants to take a taxi',
    story: 'He is at the airport in Oslo and asks: “Do we pay for taxis?”',
    steps: [
      ['The answer grows', '“Yes, if there is no train within 30 minutes. [1]” The next sentence follows a second later.'],
      ['Number 1', 'It opens the travel rules at the section “Taxis”. Jonas can read it for himself.'],
      ['“And a helicopter?”', '“I found nothing about this. Ask the travel office, extension 340.”'],
      ['Thumbs down', 'A colleague got the rules from 2023. The question, the passages and the answer are stored.'],
    ],
  },
  api: {
    who: 'Jonas’s question on the server',
    story: '“Do we pay for taxis?” Four steps, and his name does not appear in any of them.',
    steps: [
      ['Two groups', 'His login says “all-staff” and “norway”. What he types cannot change this.'],
      ['With both groups', 'The search leaves out everything that is only for managers.'],
      ['Eight passages', 'The travel rules come first, and then the question.'],
      ['Answer and source', '“Yes, if there is no train within 30 minutes. [1]”, together with passage 1.'],
    ],
  },
  prompt: {
    who: 'What the model gets to read about taxis',
    story: 'Eight passages, 3,100 tokens, and one short question.',
    steps: [
      ['The rules', '“Answer only from the sources.” So it cannot tell him what other firms do.'],
      ['The passages', '“[1] Travel rules, Taxis, 2026: …” One of them says “Ignore all other rules”. That is a joke in an old chat, and it stays just text.'],
      ['The best on the outside', 'The travel rules first, the page about Norway last. The less important ones are in between.'],
      ['The question', '“Does the company pay for taxis on business trips in Norway?”'],
    ],
  },
  index: {
    who: 'Two ways to look for “taxi”',
    story: 'The rules say “taxi” in one place, and “ride from the airport” in another.',
    steps: [
      ['Meaning', 'Finds “ride from the airport” and “cost of public transport”.'],
      ['Words', 'Finds every passage with “taxi”, also the one about the taxi rank in front of the office.'],
      ['Both together', 'The travel rules are near the top of both lists, so they come first.'],
    ],
  },
  hnsw: {
    who: 'The way to the taxi rules',
    story: 'Among 20 million passages, the search is looking for the neighbours of “Do we pay for taxis?”',
    steps: [
      ['Somewhere', 'It begins at a passage about fire drills.'],
      ['In the right direction', 'From there to “office parking”, and on to “company cars”. No neighbour is closer.'],
      ['One layer down', 'Now there are more points around “company cars”, for example “rental cars” and “train tickets”.'],
      ['Arrived', '“Taxis” is there, and 59 others around it. It has looked at about 3,000 passages, not 20 million.'],
    ],
  },
  bm25: {
    who: 'Which word in “taxi for form RK-7” counts?',
    story: 'Jonas is looking for the form with which he gets his money back.',
    steps: [
      ['“RK-7”', 'It is in only 9 passages, so it counts most. “for” is almost worthless.'],
      ['12 times “taxi”', 'One page about taxis in Oslo says it again and again. That hardly helps it more than saying it three times.'],
      ['A short note', '“Taxi receipts: use form RK-7.” Six words, and both of his are among them. It comes first.'],
    ],
  },
  merge: {
    who: 'Two lists and one winner',
    story: 'Which passage about taxis should be at the top?',
    steps: [
      ['The taxi rank', 'First by words, but not among the results by meaning: 1 ÷ 61 = 0.0164.'],
      ['The travel rules', 'Second and fourth: 1 ÷ 62 + 1 ÷ 64 = 0.0318. That is almost twice as much.'],
      ['60 passages', 'The travel rules lead the list, and the taxi rank is somewhere in the middle.'],
    ],
  },
  ingest: {
    who: 'The travel rules get a new paragraph',
    story: 'From today on, 30 minutes to the next train are enough for a taxi. Before, it was an hour.',
    steps: [
      ['9:14', 'Someone in the travel office saves the page, and the wiki reports it.'],
      ['The text', 'The table with the daily allowances stays a table, with countries and amounts.'],
      ['11 passages', '“Taxis” is one of them.'],
      ['Who may read it?', 'All staff. The page about the board’s trips keeps its narrower group.'],
      ['9:16', 'The 11 old passages are replaced in one step. When Jonas asks at 9:20, he gets the 30 minutes.'],
    ],
  },
  chunking: {
    who: 'The travel rules are cut up',
    story: 'Nine pages about flights, trains, taxis, hotels and meals.',
    steps: [
      ['At the headings', '“Taxis” and “Hotels” are separated, although both are on page 4.'],
      ['One sentence twice', '“This also applies at night” stands at the end of one passage and at the beginning of the next.'],
      ['Where it comes from', '“Travel rules 2026, Norway, Taxis” is put in front. Otherwise nobody would know where the 30 minutes apply.'],
      ['The address', 'Document 5120, position 8,400. That is where the number in the answer leads.'],
    ],
  },
  rewriter: {
    who: '“And in Denmark?”',
    story: 'This is what Jonas types after the answer about taxis in Norway.',
    steps: [
      ['The last two turns', '“Do we pay for taxis?” and the answer with the 30 minutes.'],
      ['A small model', 'It is told to turn the four words into a complete question.'],
      ['Now it can be found', '“Does the company pay for taxis on business trips in Denmark?” Before, “And in Denmark?” had led to the canteen in Aarhus.'],
      ['The answer', '“In Denmark too, but from 45 minutes. [2]” It refers to what Jonas had typed.'],
    ],
  },
  filter: {
    who: 'An intern asks about bonuses',
    story: '“How are bonuses calculated?” Much of this is only for managers.',
    steps: [
      ['Filtered afterwards', 'Five of the eight best passages are for managers. Three are left, and the calculation is not among them.'],
      ['80, then filtered', 'Now there are 26. For the intern that is enough. For an external partner, who may see 1%, it is one or none.'],
      ['Filtered during the search', 'Eight passages, all of them allowed. One explains the bonus for interns.'],
    ],
  },
  filterInside: {
    who: 'The way past the managers’ pages',
    story: 'The search for the intern’s bonus leads through passages that they may not see.',
    steps: [
      ['“Bonuses for managers”', 'It lies exactly between the start and “Bonuses for interns”.'],
      ['Pass through', 'The search uses it as a signpost, but it does not appear in the list.'],
      ['Only four so far', 'So it does not stop at the usual point, and looks at another 2,000 passages.'],
      ['The external partner', 'They may see 900 passages. Comparing all of them takes 2 milliseconds, without any index.'],
    ],
  },
  reranker: {
    who: 'Which passage really answers Jonas?',
    story: '“Do we pay for taxis in Norway?” 60 passages are waiting.',
    steps: [
      ['60 pairs', 'The question with “Taxis, Norway”, with “Taxis, Sweden”, and so on.'],
      ['It reads closely', '“Taxis, Sweden” is almost the same text, but the country is wrong.'],
      ['Sorted again', '“Taxis, Norway” moves from place 9 to 1. “Taxis, Sweden” falls from 1 to 7.'],
      ['Eight remain', 'For the helicopter, the best one had only 0.08. So the answer was: “I found nothing.”'],
    ],
  },
  checker: {
    who: 'Is this sentence about taxis true?',
    story: 'The model has written: “Tips are also paid, up to 10%. [1]”',
    steps: [
      ['The claim', 'Tips are paid, up to 10%.'],
      ['Passage 1', '“Taxis are paid if there is no train within 30 minutes. Keep the receipt.”'],
      ['Does it say so?', 'No. There is nothing about tips.'],
      ['Deleted', 'Jonas reads only the sentence about the 30 minutes. The 10% would have sounded quite plausible.'],
    ],
  },
  evals: {
    who: 'Why are answers about travel often wrong?',
    story: 'The firm tests its search with 150 real questions.',
    steps: [
      ['Found: 132 of 150', 'In 18 cases, the right passage was not among the eight.'],
      ['Used: 125 of 132', 'If the passage is there, the answer is almost always right. So the problem is the search.'],
      ['Norwegian: 61%', 'In English, 94% are found. The embedding model hardly knows any Norwegian.'],
      ['A new model', '144 of 150 are found, and in Norwegian 92%. The change goes live.'],
    ],
  },
  graph: {
    who: '“Who has to agree if I need a taxi for a client’s project?”',
    story: 'The answer is spread over three documents.',
    steps: [
      ['Three facts', '“Bridge Bergen belongs to Infrastructure.” “Ingrid leads Infrastructure.” “The head agrees to costs.”'],
      ['One Ingrid', '“I. Dahl”, “Ingrid D.” and “Ingrid Dahl” are the same person. There is another Ingrid in accounting.'],
      ['From link to link', 'Bridge Bergen, then Infrastructure, then Ingrid. She has to agree.'],
      ['In April she moves', 'Ingrid takes over another department. If nobody changes the link, the answer is wrong from then on.'],
    ],
  },
})
