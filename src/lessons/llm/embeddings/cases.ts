import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  documentsToResults: {
    who: 'A software company searches its help pages',
    story: 'Customers type questions in their own words. The help centre has 1,200 pages, written in the words of the product team.',
    steps: [
      ['6,800 passages', 'Pages are cut at their headings, so “Reset your password” and “Change your email” are separate.'],
      ['One vector for each', 'Running all passages through the embedding model takes a few minutes, once.', '[0.021, −0.114, 0.067, …] 1,024 numbers'],
      ['A column in Postgres', 'The passages were already there. The team adds a vector column and an index next to the text.'],
      ['“cant get into my acount”', 'The question goes through the same model. The two typos hardly move the vector.'],
      ['“Reset your password” is first', 'It shares no important word with the question. Error codes such as E-4012 go through keyword search as well, because meaning does not help there.'],
    ],
  },
  wordMap: {
    who: 'A recipe site suggests replacements',
    story: 'A cook has no crème fraîche. The site wants to suggest something similar without anybody writing a list.',
    steps: [
      ['80,000 recipes as text', 'The site trains word vectors on its own recipes, so each ingredient is described by what it is cooked with.'],
      ['Close neighbours', 'Sour cream and yoghurt appear in the same kinds of dishes and end up near crème fraîche.', 'sour cream 0.88   yoghurt 0.81   mascarpone 0.74'],
      ['A surprise in the list', 'Chives score 0.70. They are not a replacement, but they are used in the same dishes.'],
      ['A filter on top', 'The site only suggests neighbours from the same shelf, dairy. Being close means “used alike”, not “the same”.'],
    ],
  },
  company: {
    who: 'A music service learns which songs belong together',
    story: 'The same method works for playlists: a song is a “word” and a playlist is a “sentence”. Nobody has to describe the music.',
    steps: [
      ['Songs in the same lists', 'Two quiet piano pieces appear together in 9,000 playlists called “focus” or “study”.'],
      ['Random start', 'Every song gets 50 random numbers, so at first a lullaby may sit next to heavy metal.'],
      ['Pulled together', 'The numbers are adjusted until close songs are the ones that share playlists.'],
      ['“More like this”', 'The nearest neighbours of a piano piece are other quiet pieces, even by artists nobody has heard of.'],
    ],
  },
  row: {
    who: 'A job site compares two job titles',
    story: 'Somebody searches for “nurse”. Should “midwife” be on the same page of results?',
    steps: [
      ['Row of “nurse”', 'The site looks up its list of numbers. No single number means “health care”.', '[0.61, −0.32, 0.88, …]'],
      ['Row of “midwife”', 'High and low in mostly the same places.', '[0.57, −0.29, 0.79, …]'],
      ['Row of “welder”', 'A different pattern altogether.', '[−0.44, 0.71, 0.05, …]'],
      ['One comparison', '“nurse” and “midwife” score 0.79, “nurse” and “welder” 0.18. The site shows midwife jobs under the nursing ones.'],
    ],
  },
  wordToVector: {
    who: 'A pet shop’s chat reads “parcel”',
    story: 'A customer asks “Where is my parcel?”. This is the first thing that happens to the fourth token. The number is from GPT-2’s real vocabulary.',
    steps: [
      ['“ parcel”', 'With the space in front, because it follows another word.'],
      ['25232', 'Its number in the list.'],
      ['Row 25232', 'The same row whether it is a parcel of cat food or a parcel of land.'],
      ['768 numbers', 'The layers will add the rest: this is a question, about a delivery, from someone who is waiting.'],
    ],
  },
  angle: {
    who: 'A bank groups complaints about the same problem',
    story: 'On Monday, 300 complaints arrive. The bank wants to see at once that 40 of them describe one broken cash machine.',
    steps: [
      ['Two complaints', 'Different words and different lengths.', '“ATM on Mill Road ate my card”\n“The machine near the bakery kept my bank card and I had to walk home”'],
      ['A small angle', 'Cosine 0.86. Both arrows point towards “cash machine keeps card”.'],
      ['Length does not count', 'The second complaint is twice as long. That changes nothing, because only the direction is compared.'],
      ['A threshold from real data', 'The team tries limits on last month’s complaints. Above 0.80, pairs nearly always belong together, so those form a group.'],
    ],
  },
  cosine: {
    who: 'A streaming service compares two viewers',
    story: 'Each viewer is a list of hours per genre: comedy and crime. Ana watched 3 and 4 hours, Ben 6 and 8.',
    steps: [
      ['3 × 6 + 4 × 8 = 50', 'Hours in the same genre are multiplied and added.'],
      ['5 and 10', 'Ana: √(9 + 16) = 5. Ben: √(36 + 64) = 10. He watches twice as much.'],
      ['50 ÷ (5 × 10) = 1', 'Exactly the same taste. The amount they watch does not matter.'],
    ],
  },
  arithmetic: {
    who: 'A furniture shop offers “the same, but cheaper”',
    story: 'Every product has a vector made from its description. The team wonders whether “cheaper version of” is a direction.',
    steps: [
      ['Find the step', 'Take 200 pairs of an expensive and a budget sofa, and average the difference between their vectors.'],
      ['Apply it to a lamp', 'Vector of a €400 brass lamp, plus the average step.'],
      ['Search near the result', 'The closest product is a €60 lamp in brass colour. That works.'],
      ['Check before trusting', 'For rugs, the nearest result is often the same rug in another size. The shop excludes the start product and keeps the price as an ordinary filter.'],
    ],
  },
  kingQueen: {
    who: 'A travel site looks for “the Lisbon of Italy”',
    story: 'A visitor loved Lisbon and wants something like it in Italy. The site tries arithmetic on the vectors of its city guides.',
    steps: [
      ['Lisbon', 'Hills, trams, the sea, seafood, Portugal: all mixed into one list of numbers.'],
      ['− Portugal', 'Removes much of what is only about the country.'],
      ['+ Italy', 'Adds what Italian places have in common.'],
      ['Search', 'Genoa and Naples come out on top: hilly port cities. A nice suggestion, but an editor still looks at the list.'],
    ],
  },
  context: {
    who: 'An insurer reads the word “claim”',
    story: 'Two emails arrive. In one, a customer wants money. In the other, a customer doubts an advert.',
    steps: [
      ['Same start', '“I want to claim for my bike” and “your claim that it is free is wrong” use the same row of the table.'],
      ['Early layers', '“bike” and “want to” start to pull the first one towards insurance.'],
      ['Later layers', 'The two vectors are now clearly apart: a request for money, and a statement.'],
      ['The right team', 'A small classifier reads the last vector. The first email goes to the claims team and the second to customer relations.'],
    ],
  },
  bank: {
    who: 'A gardening forum reads “plant”',
    story: 'The sentence is “the river near the power plant”. On a forum about gardens, that word usually means something green.',
    steps: [
      ['“plant”', 'The row holds a mixture: leaves, factories, and the verb.'],
      ['Reads “power”', 'The word directly before it gets most of the attention.'],
      ['Factory gets stronger', 'What came from “power” is added, and the green meaning fades.'],
      ['Settled a few layers later', 'With “river” as well, the vector now sits near “station” and “energy”.'],
    ],
  },
  search: {
    who: 'A city website answers residents',
    story: 'Residents do not know the city’s official terms. The website searches 900 pages by meaning.',
    steps: [
      ['“old sofa”', 'A resident types two words. No page contains the word “sofa”.'],
      ['Every page gets a score', 'The question’s vector is compared with all 900 vectors, which takes a few milliseconds.', 'Bulky waste collection 0.71\nSecond-hand shop 0.58\nOpening hours of the museum 0.09'],
      ['“Bulky waste collection”', 'The right page is first, though it only speaks of “large household items”.'],
      ['“Form 27B”', 'The next resident searches for a form. All pages about forms score alike, so the site also searches for the exact text.'],
    ],
  },
  contrastive: {
    who: 'A tax office trains search on its own questions',
    story: 'A general embedding model confuses “tax return” with “return of goods”. The office has 30,000 questions with the page that answered each.',
    steps: [
      ['“When is my return due?”', 'Paired with the page “Deadlines for income tax”.'],
      ['Pages that look right', 'Including “How to return a faulty product”, the page the old model used to pick.'],
      ['Closer and further', 'The deadline page moves towards the question and the product page away from it. After 30,000 pairs, “return” means tax here.'],
    ],
  },
})
