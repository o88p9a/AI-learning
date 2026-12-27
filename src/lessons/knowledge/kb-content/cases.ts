import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  trust: {
    who: 'How much paid leave for moving house?',
    story: 'An employee asks the company’s assistant. The search returns three texts, and each one gives another number.',
    steps: [
      ['Only the texts', '“Two days.” “One day.” “I got two, ask your boss.” Two of three say two, so that looks right.'],
      ['Where they come from', 'The second one is from the works agreement. The others are an old wiki page and a chat message.'],
      ['When they were written', 'Works agreement: January 2026. Wiki: 2020.'],
      ['The answer', '“One day, since January 2026. [Works agreement, § 14]” A program can decide this too, because source and date are stored with each text.'],
    ],
  },
  leaveOut: {
    who: 'A city government cleans up its intranet',
    story: '18,000 pages before the first search.',
    steps: [
      ['4,100 drafts', 'One of them promised free parking from 2028.'],
      ['6,300 pages nobody opens', 'The list goes to the owners. They save 200, among them the plan for floods, which is read once in ten years.'],
      ['900 almost empty ones', '“Under construction” since 2017.'],
      ['14 passwords', 'Found by a scanner. All 14 are changed the same day, because deleting the page would not be enough.'],
      ['6,700 are left', 'Searching them is not only quicker. The right page has far fewer rivals.'],
    ],
  },
  clean: {
    who: 'The city’s page about dog tax',
    story: 'A resident searches for “moving” and gets the page about dog tax first.',
    steps: [
      ['As it was saved', 'The menu is part of the text.', 'Home | Moving | Passports | Marriage | Contact\nDog tax is €90 a year.'],
      ['Why it won', 'The menu says “Moving”, and the page is so short that one word counts for a lot.'],
      ['Cleaned', 'It no longer matches “moving” at all.', 'Dog tax is €90 a year.'],
      ['Now in first place', '“Register your new address”. The same rule removed the menu from 6,700 pages.'],
    ],
  },
  duplicate: {
    who: 'A chain of clinics looks for copies',
    story: 'Three pages about preparing for an examination. Which ones are the same?',
    steps: [
      ['98% alike', '“Colonoscopy, info sheet” and “Colonoscopy, info sheet (new)”. One comma is different. Merged.'],
      ['94% alike', '“Preparation for adults” and “for children”. The dose is different. Merging them would be dangerous.'],
      ['11% alike', '“What to eat the day before” and “Your diet before the examination”. They say the same in other words.'],
      ['No single number', 'At 90% the children’s dose would be lost, and at 95% the third pair is missed. So above 80%, a nurse decides.'],
    ],
  },
  scale: {
    who: 'The clinics have 52,000 documents',
    story: 'Comparing each with every other would be 1.35 billion pairs.',
    steps: [
      ['19,000 exact copies', 'Mostly forms that every ward had saved for itself. Found in a few seconds.'],
      ['33,000 signatures', '100 numbers for each document that is left.'],
      ['4,200 candidate pairs', 'Instead of 540 million. Another 600 come from similar vectors.'],
      ['3,900 merged by rule', 'A model sorts out most of the rest. 140 pairs with doses go to a pharmacist.'],
    ],
  },
  conflict: {
    who: 'Four contradictions in a travel agency',
    story: 'All four come up in the first week, and each is settled in another way.',
    steps: [
      ['Deposit: 20% or 30%?', 'The terms were changed in March. 30% stays, and the old page is retired.'],
      ['“Breakfast included” and “not included”', 'Both are true, one in summer and one in winter. The season is added to both.'],
      ['Which island is quieter?', 'Two travel guides disagree. The answer names both and does not pretend that one is right.'],
      ['“You don’t need a visa, trust me”', 'A comment in a forum against the foreign ministry. It leaves the index.'],
    ],
  },
  oldPage: {
    who: 'A model that knew better',
    story: '“Do I need a visa for a week in this country?” The model knows that the rule was dropped in 2024.',
    steps: [
      ['Without documents', '“No, not since 2024.” Right.'],
      ['With a page from 2022', '“Yes, you need a visa.” It believes the page more than itself.'],
      ['“Answer only from the sources”', 'Now it is even more certain, and names the page as proof.'],
      ['With one more sentence', '“This page was valid until 31 March 2024.” Now the answer is right again. A date at the top of the page would not have been enough.'],
    ],
  },
  retire: {
    who: 'The travel agency retires “Deposit 20%”',
    story: 'Customers who booked in February still have the old terms.',
    steps: [
      ['valid_until: 2026-03-01', 'That night the page leaves the index.'],
      ['Link to the new page', 'An old newsletter still points to the page. Readers now land on “Deposit 30%”.'],
      ['Still in the archive', 'In July a customer from February complains. The team finds the old terms in a minute.'],
      ['“How high is the deposit?”', 'Expected: 30%. In October an import brings the old page back, and the test catches it.'],
    ],
  },
  write: {
    who: 'A swimming pool rewrites one page',
    story: 'It was called “News 4” and said: “We close earlier then. Children pay less, see above.”',
    steps: [
      ['The title', '“Opening hours and prices in the winter holidays”. Now a search for “winter” finds it.'],
      ['The subject', '“We” becomes “The indoor pool”. There is also an outdoor pool with other hours.'],
      ['The numbers', '“Children under 14 pay €3.50.” There is no “above” in a single passage.'],
      ['The dates', '“From 20 December 2026 to 6 January 2027, the indoor pool closes at 18:00.” In February, everyone can see that this is over.'],
    ],
  },
  metadata: {
    who: 'A manufacturer of washing machines narrows it down',
    story: '“Water stays in the drum.” There are 9,000 help pages for 300 models.',
    steps: [
      ['Model WM-500', 'The customer’s account says which one they have. 9,000 pages become 40.'],
      ['For customers', 'Pages for technicians are left out. That leaves 22.'],
      ['Valid now', 'Without pages for old software, there are 15. “Clean the pump filter” is among them.'],
      ['The missing label', 'Twelve pages have no model at all. They stay in the search with a lower rank, and their owners get a list.'],
    ],
  },
  details: {
    who: 'Where the labels on 9,000 pages came from',
    story: 'Nobody at the washing machine maker filled in 9,000 forms.',
    steps: [
      ['Copied: date and author', 'For all 9,000, in one night.'],
      ['By rule: the model', 'It is in the folder’s name.', '/manuals/WM-500/… → model: WM-500'],
      ['By a small model: the topic', 'Chosen from a list of 14, such as “drain”, “noise” or “door”. In a sample of 50, 47 were right.'],
      ['By people: the owner', '30 owners for 300 models, decided in one meeting.'],
    ],
  },
  map: {
    who: 'An agent looks for the rule on business flights',
    story: '“May I fly business class to Singapore?” The company’s drive has 60 folders.',
    steps: [
      ['The top folder', '“Finance”, “Finance NEW”, “Misc”, “Anna”. It guesses, opens nine files, and gives up after 40,000 tokens.'],
      ['The same drive, tidied up', '“travel: bookings, flights, hotels, expenses”.'],
      ['One list, one page', 'It opens travel/flights.md. “Business class from 8 hours of flight time.”'],
      ['And what is not there', 'The index says: “Not here: visas, ask the travel desk.” The agent does not even start to search for them.'],
    ],
  },
})
