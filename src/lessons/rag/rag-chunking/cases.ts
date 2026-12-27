import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  playground: {
    who: 'A travel insurer cuts up its policy',
    story: 'Customers ask what is covered. The policy is one long text of 9,000 words.',
    steps: [
      ['Every 100 words', 'One passage ends with “We do not pay for” and the next begins with “skiing accidents”. Read alone, the second one says the opposite.'],
      ['With overlap', 'Now “We do not pay for skiing accidents” is complete in one of them. The index has grown by a fifth, full of repeats.'],
      ['At natural breaks', '“Winter sports” is one passage, with its rule and its exceptions.'],
      ['Read ten at random', 'The team reads ten passages alone, as the search will see them. Two make no sense without their heading, so headings are added.'],
    ],
  },
  extract: {
    who: 'A phone shop reads its supplier’s price list',
    story: 'The list is a PDF. A customer asks: “How much is a new battery for the X20?”',
    steps: [
      ['On the page', 'A table with models on the left and repairs across the top. X20, battery: €79.'],
      ['Plain extraction', 'All numbers are there, but in one long row. The assistant answers €129, the price of a screen.', 'Model Screen Battery X10 X20 €99 €129 €59 €79'],
      ['Layout-aware', 'The table is a table again, and the answer is €79.', '| X20 | €129 | €79 |'],
      ['A cheap test', 'The shop now checks ten prices after every import. If one is wrong, the new list is not used.'],
    ],
  },
  extractors: {
    who: 'A law firm sorts 40,000 files',
    story: 'Reading every file with the best and most expensive tool would cost more than the whole project.',
    steps: [
      ['3,000 web pages', 'Court decisions. The main text is taken, and menus are dropped.'],
      ['21,000 Word files', 'Contracts. Headings and numbered clauses are already marked in the file.'],
      ['14,000 digital PDFs', 'A parser puts columns back in order. Tables of fees are checked by hand.'],
      ['2,000 scans', 'Old files with stamps and handwriting. Only these go through a vision model, at about fifty times the price per page.'],
    ],
  },
  size: {
    who: 'A bike rental looks for the right passage size',
    story: '“What happens if I return the bike late?” The rule is three sentences long: a fee, a limit, and an exception for breakdowns.',
    steps: [
      ['20 words', 'The passage holds the fee. The exception is missing, and a customer with a flat tyre is told to pay.'],
      ['60 words', 'All three sentences and hardly anything else.'],
      ['400 words', 'The rule is in there, next to insurance, helmets and opening hours. The model finds it, but the search often picks another page.'],
      ['Tested on 50 questions', 'Between 60 and 120 words, all sizes do well. The rental takes 100 and moves on to other problems.'],
    ],
  },
  context: {
    who: 'A sentence that nobody can find',
    story: 'A software company’s handbook says: “It can be extended once, by up to six months.” An employee asks whether a trial period can be made longer.',
    steps: [
      ['The passage alone', '“It” could be a contract, a loan or a holiday. The search returns five other pages.'],
      ['Title and heading', 'Free and simple. Now the words “trial period” are there.', 'Handbook > New employees > Trial period\nIt can be extended once, by up to six months.'],
      ['A written context', 'A small model adds what the heading leaves out: that this is about the company’s German office.'],
      ['The right answer', '“Yes, once, by up to six months. This applies to the German office.” The employee works in Spain, and asks HR.'],
    ],
  },
  contextSteps: {
    who: 'The handbook gets context for each passage',
    story: '180 pages, 900 passages, done in one evening.',
    steps: [
      ['The chapter and one passage', 'The chapter stays in the cache, so the 40 passages of a chapter cost little more than one.'],
      ['Two sentences', 'Written by a small model.', 'From the chapter for the German office. About extending the trial period of new employees.'],
      ['Both are indexed', '“Trial period” is now in the word index and in the vector.'],
      ['The original stays', 'The answer quotes “It can be extended once” from the handbook, and never the generated sentences.'],
    ],
  },
  ownWords: {
    who: 'A town library places a visitor’s question on its map',
    story: 'The library has a page for each of its services. A visitor writes: “my kid needs a quiet spot for homework”.',
    steps: [
      ['The question gets a place', 'Between the pages about children and those about rooms.'],
      ['Close by', '“Study rooms”, “Homework help” and “Children’s corner”.'],
      ['Far away', '“Paying a fine” and “Printing”. No word was compared: it is only the distance that counts.'],
      ['Close is not yet right', '“Children’s corner” is near, but it is the loudest place in the building. The model reads all three pages and suggests the study rooms.'],
    ],
  },
  record: {
    who: 'One row in a hospital’s guideline search',
    story: 'A nurse asks how often a dressing must be changed. This is the row that answers.',
    steps: [
      ['What the model reads', 'The text, word for word.', 'text: "Change the dressing every 24 hours, or at once if it is wet."'],
      ['Who may read it', 'Wards and surgery. A visitor’s chat uses the same database and never gets this row.', 'groups: ["ward", "surgery"]'],
      ['Where it comes from', 'The link leads to the exact paragraph, and the date shows that it is current.', 'url: /guidelines/wounds#dressings\nupdated: 2026-09-14'],
      ['Has it changed?', 'The guideline is updated in December. The fingerprint differs, so this row is embedded again. 4,100 others are not.', 'hash: 9f2c… → 41ab…'],
    ],
  },
  sync: {
    who: 'An airline changes its baggage rules',
    story: 'The rules are 120 passages long. On Monday three things happen.',
    steps: [
      ['The price for a second bag', 'One passage changes. One embedding call, and the new price is searchable after a minute.'],
      ['The musical instruments page is removed', 'Four passages are deleted. Without this step, the assistant would go on offering a service that has ended.'],
      ['A better embedding model', 'All 120 passages are embedded again, and all the questions too from that moment on.'],
      ['A night without changes', 'All fingerprints match, and the run ends after two seconds.'],
    ],
  },
  twoIndexes: {
    who: 'The airline moves to a new embedding model',
    story: 'The assistant answers questions around the clock, so it cannot be switched off for this.',
    steps: [
      ['Overnight', '61,000 passages are embedded with the new model, into a second index.'],
      ['Tuesday', 'A new rule for power banks is written into both.'],
      ['200 test questions', 'The new model finds the right passage for 91%, the old one for 86%. For flight numbers it is slightly worse.'],
      ['Wednesday, 10:00', 'One setting changes, for questions and index at the same time.'],
      ['A week later', 'Nobody has complained, and the old index is deleted.'],
    ],
  },
  syncRun: {
    who: 'A new price for a second bag',
    story: 'An editor at the airline saves the page at 9:12.',
    steps: [
      ['9:12', 'The editing system sends an event with the page’s address.'],
      ['14 passages', 'The page is cut again in the same way as before.'],
      ['14 fingerprints', 'Made from the text and the name of the embedding model.'],
      ['13 the same, 1 new', 'Only the passage with the price is embedded.'],
      ['9:13', 'Old passage out, new one in, in a single step. Nobody gets both prices.'],
    ],
  },
})
