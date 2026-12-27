import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  hero: {
    who: 'A car parts shop tries both searches',
    story: 'Mechanics search by number, drivers search by symptom. The shop has 80,000 parts.',
    steps: [
      ['“1K0 615 301”', 'Keyword search finds the brake disc at once. Vector search offers 20 other discs with similar numbers.'],
      ['“squeaks when I brake”', 'No product contains these words, so keyword search finds nothing. Vector search finds brake pads and anti-squeal paste.'],
      ['“brake disc golf 7”', 'Both find the right shelf, and each has one good result that the other missed.'],
      ['Both, merged', 'The shop runs the two searches side by side. Searches without any useful result fall from 18% to 6%.'],
    ],
  },
  inverted: {
    who: 'The index at the back of a cookery book',
    story: 'You have half a cabbage left. The book has 380 pages, and nobody reads them all to find a recipe.',
    steps: [
      ['Look up “cabbage”', 'The index is sorted by word.', 'cabbage: 44, 91, 203'],
      ['Look up “bacon” as well', 'Two words, two short lists.', 'bacon: 17, 91, 150, 203'],
      ['Compare the lists', 'Pages 91 and 203 are in both.'],
      ['Open two pages', 'The other 378 are never touched. A search over a million documents works the same way, and is just as quick for that reason.'],
    ],
  },
  bm25: {
    who: 'A recruiter searches CVs for “welding”',
    story: 'There are 1,000 CVs, and 40 of them contain the word.',
    steps: [
      ['A rare word counts', '40 of 1,000 is rare, so “welding” gives many points. “Team” is in 900 CVs and gives hardly any.'],
      ['One CV says it once', 'A good sign, and most of the points.'],
      ['Another says it 30 times', 'The applicant had read that this helps. It earns a little more than three times would, and not ten times as much.'],
      ['A CV of 14 pages', 'It mentions everything once. Because it is so long, a single “welding” counts for less.'],
    ],
  },
  bm25ideas: {
    who: 'A gardening forum searches “black spots on tomato leaves”',
    story: '50,000 posts, most of them about tomatoes.',
    steps: [
      ['“spots” beats “tomato”', '“Tomato” is in every third post and says little. “Spots” is in one of a hundred.'],
      ['“spots spots spots”', 'A desperate post says it nine times. It does not push the good answers off the first page.'],
      ['A yearly diary of 8,000 words', 'It contains all the words, in different months. A short post with all of them in one sentence comes first.'],
    ],
  },
  fusion: {
    who: 'Two librarians recommend books',
    story: 'You ask for “a novel about the sea, not too sad”. One librarian looks through titles and keywords, the other goes by mood.',
    steps: [
      ['The first one’s list', '1. “The Sea”   2. “Sea Stories”   3. “The Lighthouse Summer”'],
      ['The second one’s list', '1. “A Boat for Two”   2. “The Lighthouse Summer”   3. “Island Post”'],
      ['Count places, not opinions', 'One gives marks up to 100, the other up to 5. The marks cannot be added, but the places can.'],
      ['“The Lighthouse Summer” wins', 'Third and second place together beat a single first place.', '1/63 + 1/62 = 0.032\n1/61 = 0.016'],
    ],
  },
  towardsReading: {
    who: 'A recipe site compares four ways to search',
    story: '“Something with chickpeas, but no garlic”. There are 200,000 recipes.',
    steps: [
      ['One point per recipe', 'Hummus comes first, which is full of garlic. “No garlic” is squeezed into the same point as everything else.'],
      ['Weighted words', 'The recipes also match “garbanzo”, a word that nobody typed. “No” is still ignored.'],
      ['A point for each word', '“Chickpeas” finds its match in the ingredients instead of somewhere in the text. The index is many times larger.'],
      ['Reading 50 recipes', 'Only now is garlic in the ingredients counted against a recipe. A chickpea and spinach curry without garlic comes first.'],
    ],
  },
  separate: {
    who: 'A hotel’s guest questions, compared by vector',
    story: 'A guest asks: “Can I check out later on Sunday?”',
    steps: [
      ['The guest’s question', 'Read at the moment it arrives.'],
      ['“Check-out is at 11:00”', 'Read last month, when nobody had asked about Sundays.'],
      ['One vector', 'It stands for checking out, late and Sunday, all in one.'],
      ['One vector', 'It has been stored since last month and costs nothing now.'],
      ['Close, and so is another', '“Late check-in on Sundays” is just as close. The search cannot see that it is about arriving.'],
    ],
  },
  together: {
    who: 'The same question, read together with each passage',
    story: '“Can I check out later on Sunday?” The search returned 30 passages.',
    steps: [
      ['Question and one passage', 'Thirty pairs, one for each candidate.'],
      ['“out” against “in”', 'The model reads “check out” next to “late check-in” and notices that they are opposites.'],
      ['0.91 and 0.08', '“On Sundays, rooms are free until 13:00” rises from ninth place to first. The page about arriving falls to the bottom.'],
    ],
  },
  rerank: {
    who: 'An IT helpdesk sorts its results again',
    story: 'An employee writes: “printer prints blank pages”. The answer exists, but it is in fifth place.',
    steps: [
      ['The search’s order', '1. Printing on both sides   2. Set up a printer   3. Blank page in a document   4. Order paper   5. Clean the print head'],
      ['Read each with the question', 'The first four share its words, but none of them is about this problem.'],
      ['A new order', '“Clean the print head” gets 0.92 and moves to first place.'],
      ['Three are dropped', 'They score below 0.3. The model reads two short pages instead of five, and the answer no longer mentions ordering paper.'],
    ],
  },
  funnel: {
    who: 'A city’s service portal, from 220,000 passages to one prompt',
    story: 'A resident asks: “Where do I register my new address?”',
    steps: [
      ['220,000 stored passages', 'Everything the city has published, in all departments.'],
      ['100 candidates', 'Found in 20 ms. The right page is among them, in 23rd place.'],
      ['5 are kept', 'The reranker needs 150 ms. The right page is now second.'],
      ['2,000 tokens', 'The model reads five passages. If the city had sent all 100, it would have been 40,000 tokens for each question.'],
    ],
  },
  rewrite: {
    who: 'A bank’s chat turns messages into searches',
    story: 'People type the way they talk. The bank’s pages are written differently.',
    steps: [
      ['“and for my son?”', 'The chat was about opening an account. It searches for “Open an account for a child”.'],
      ['“lost card and new PIN”', 'Two searches: “Report a lost card” and “Order a new PIN”. The answer has two parts.'],
      ['“abroad”', 'One word. The model writes a possible answer about paying in other countries, searches for pages like it, and throws the text away.'],
      ['“How do I close my account?”', 'Clear already. It is searched as it is, which saves half a second.'],
    ],
  },
  whenRewrite: {
    who: 'The bank decides when a rewrite is worth it',
    story: 'Each rewrite adds about 400 ms, and the bank answers 30,000 questions a day.',
    steps: [
      ['One in four', '“And for my son?” needs the conversation, so it is always rewritten.'],
      ['Three in four', 'They are searched directly. For most, the best result scores above 0.7.'],
      ['“money stuck in transit”', 'The best score is 0.2. The bank’s pages say “pending transfer”.'],
      ['One more try', 'With the new words, the right page scores 0.88. There is no third round: after that, the chat offers a person.'],
    ],
  },
})
