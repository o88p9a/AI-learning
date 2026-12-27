import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  hero: {
    who: 'A photo app finds similar pictures',
    story: 'A user taps a photo of a beach at sunset. The app has 4 million photos, each with a vector.',
    steps: [
      ['Compare everything', 'Right every time, and it takes about half a second on one core. The app does it once a night to check the fast way.'],
      ['Walk a graph', 'From any photo to a better one, and on to a better one again. After about 2,000 comparisons it arrives at the other sunsets, in 5 milliseconds.'],
      ['Nearest groups', 'Sunsets, beaches and portraits are in different groups. Two groups are opened. A sunset in the mountains is missed, because it lies in a third.'],
      ['The choice', 'The app walks a graph. 97 of 100 results are the same as with the exact search, and nobody misses the other three.'],
    ],
  },
  exactSearch: {
    who: 'A dentist’s practice searches 8,000 notes',
    story: 'The practice asked for an expensive vector database. It turned out that it does not need one.',
    steps: [
      ['8,000 comparisons', 'All of them, for each question.'],
      ['The best five', 'Kept in a short list while the search runs through the notes.'],
      ['Under a millisecond', 'And never wrong. A table in the database they already had is enough for years.'],
    ],
  },
  graphSearch: {
    who: 'Finding a flat through people who know people',
    story: 'You are new in a city and look for a flat with a garden near the harbour. This is how a graph search works, with people instead of vectors.',
    steps: [
      ['One person you know', 'A colleague, who lives nowhere near the harbour.'],
      ['Whom do they know?', 'One of their friends lives by the river, which is closer.'],
      ['Ask that friend', 'They know somebody at the harbour, and you go on from there.'],
      ['Nobody knows better', 'You have asked 12 people out of 300,000 and found three flats. A fourth one, known only to a hermit, you never hear about.'],
    ],
  },
  groupSearch: {
    who: 'A supermarket’s product search',
    story: '30,000 products are sorted into groups by meaning.',
    steps: [
      ['170 groups, made at night', 'One is about breakfast, one about cleaning.'],
      ['“oat drink”', 'The question is compared with 170 centres. Closest are “milk products” and “breakfast”.'],
      ['Two groups are opened', '350 products are compared. An oat drink for cooking stands in “baking” and is missed until a third group is opened.'],
    ],
  },
  exactCost: {
    who: 'A start-up grows from 10,000 to 5 million passages',
    story: 'It began with exact search, 1,024 numbers per vector, and looks at the time for one question each year.',
    steps: [
      ['Year 1: 10,000', 'About 1 ms. Nobody even thinks of an index.'],
      ['Year 2: 300,000', '31 ms. Still fine for one user, but at 100 questions a second it keeps three cores busy.'],
      ['Year 3: 5 million', 'Half a second per question. Users notice.', '5,000,000 × 1,024 ÷ 10 billion ≈ 0.5 s'],
      ['An index', 'With HNSW it is 4 ms again, and the exact search stays as a weekly test.'],
    ],
  },
  cheaperExact: {
    who: 'A bookkeeping service with 2,000 small clients',
    story: '12 million receipts in one table. Each client only ever searches their own.',
    steps: [
      ['Client 731 has 6,000', 'An ordinary index on the client number finds them. 12 million have become 6,000.'],
      ['One multiplication', '6,000 vectors against one question, in well under a millisecond.'],
      ['Half the memory', 'With two bytes per number, more clients stay in memory. The results are the same for all 500 test questions.'],
    ],
  },
  hnsw: {
    who: 'Travelling from Oslo to a village in Portugal',
    story: 'An HNSW index has layers, like a map with motorways, roads and paths. Nobody walks through every village on the way.',
    steps: [
      ['Top layer: flights', 'Only a few big cities. From Oslo, the closest one to the village is Lisbon.'],
      ['Middle layer: trains', 'More stops. From Lisbon to the nearest town.'],
      ['Bottom layer: every village', 'Short steps from neighbour to neighbour, until no village is closer.'],
      ['A higher ef', 'Like asking at five villages instead of one before you decide. It takes longer, and you are less likely to stop in the wrong valley.'],
    ],
  },
  addVector: {
    who: 'A new photo joins the photo app’s index',
    story: 'A user uploads a picture of a lighthouse. It becomes number 4,000,001.',
    steps: [
      ['Bottom layer only', 'As with 15 out of 16 photos. The draw is random and has nothing to do with the picture.'],
      ['Down to the coast', 'The usual search ends near other lighthouses and cliffs.'],
      ['64 candidates', 'The closest photos found on the way.'],
      ['16 links', 'To lighthouses, but also to a harbour and a cliff, so that the graph stays connected.'],
      ['One old photo lets go', 'It had too many links and drops the one it needed least.'],
    ],
  },
  ivf: {
    who: 'A news archive looks for articles about a flood',
    story: '2 million articles in 1,400 groups. A journalist asks: “floods that closed schools”.',
    steps: [
      ['1 group opened', 'The group “weather”. It misses a good article that lies just across the border, in “education”.'],
      ['5 groups', 'Now it is found. 7,000 articles are compared instead of 1,400.'],
      ['37 groups', 'The square root of 1,400. 98% of the true best results, in 20 milliseconds.'],
      ['A year later', 'A new topic has filled three groups to the brim, and results get worse. The archive rebuilds its groups every quarter.'],
    ],
  },
  kmeans: {
    who: 'A city places twelve new parcel stations',
    story: 'Every home should have a short way. The same method makes the groups of an index.',
    steps: [
      ['Twelve guesses', 'Twelve homes, picked at random, are the first places.'],
      ['Every home to its nearest', 'One station in the centre gets a quarter of the city.'],
      ['Move to the middle', 'Each station moves to the centre of its homes. After nine rounds, the places hardly change.'],
    ],
  },
  quantize: {
    who: 'A paint shop writes down colours',
    story: 'A customer’s colour could be stored as exact measurements. The shop writes four short codes instead, one for each property.',
    steps: [
      ['Exact measurements', 'Eight numbers for one colour. For 10 million colours, that is a lot of paper.'],
      ['A fan of samples', 'For each pair of numbers there is a book of 256 samples. The closest one is chosen.'],
      ['Four codes', 'The colour is now four short entries.', '17 · 203 · 88 · 41'],
      ['Close, not exact', 'Mixed from the codes, it is a tiny bit greener. To find similar colours that is good enough. For the final order, the shop looks up the exact numbers.'],
    ],
  },
  memory: {
    who: 'A patent search with 100 million passages',
    story: 'Vectors of 1,024 numbers. The team compares what they cost in memory.',
    steps: [
      ['4 bytes per number', '410 GB. Only very large servers have that much.'],
      ['2 bytes', '205 GB. The results are practically the same, so everybody takes this step.'],
      ['1 bit', '13 GB. It fits on one ordinary machine, but 12% of the right passages are lost.'],
      ['1 bit, then a second look', '200 candidates are compared with their full vectors from disk. The loss shrinks to 2%, and the search takes 30 milliseconds.'],
    ],
  },
  twoPasses: {
    who: 'One search in the patent database',
    story: '“Hinge that folds in both directions”, among 100 million passages.',
    steps: [
      ['The tiny versions', 'The search returns 200 candidates from memory. The best patent is among them, in 63rd place.'],
      ['200 full vectors', '400 KB, read from disk in a few milliseconds.'],
      ['From 63rd to 2nd', 'Compared exactly, the right patent moves up. 20 of the 200 go on to the next step.'],
    ],
  },
  filter: {
    who: 'A hospital group with 30 clinics',
    story: 'A doctor in the smallest clinic searches for “allergy to contrast agent”. She may see 1% of all records.',
    steps: [
      ['Filter afterwards', 'The 20 closest records of all clinics are found, and all 20 belong to others. The screen stays empty.'],
      ['Keep searching', 'After about 500 records, five of her own have turned up. It works, but takes longer.'],
      ['Filter first', 'Her clinic has 9,000 records. They are picked by an ordinary index and all compared, in a millisecond.'],
      ['Who notices?', 'In the largest clinic everything looked fine. The empty screen only showed up when the team tested with the smallest one.'],
    ],
  },
  pickFilter: {
    who: 'A software company serves customers of every size',
    story: 'One table, 50 million passages, and filters that leave very different amounts.',
    steps: [
      ['A bakery with 900', 'Filter first and compare all 900.'],
      ['A bank with 2 million', '4% of the data. The index keeps going until it has enough of the bank’s passages.'],
      ['“Not archived”', 'It leaves 95%. Search first, ask for 25 instead of 20, and drop the few archived ones.'],
      ['A ministry', 'It gets its own partition. The contract demands it, and its nightly import no longer slows anybody down.'],
    ],
  },
  describeData: {
    who: 'Four projects, four choices',
    story: 'A consultant is asked the same question four times a month: “Which vector database do we need?”',
    steps: [
      ['A club with 3,000 documents', 'None. A column in the database it already has.'],
      ['A webshop with 2 million', 'HNSW in Postgres, with two bytes per number.'],
      ['An archive with 40 million', 'It does not fit in the memory of the server they have. Small vectors in memory, originals on disk.'],
      ['A web search with 3 billion', 'Many machines and a managed service. The consultant’s first question is whether all 3 billion are needed.'],
    ],
  },
  recallTest: {
    who: 'A webshop checks its product search',
    story: 'The search feels fine. Nobody has ever measured what it misses.',
    steps: [
      ['200 searches from last week', 'Including those with the filter “in stock, size 46”.'],
      ['The true top 10', 'The index is switched off for a test copy, and the search takes its time.'],
      ['The same searches again', 'This time with the index, as customers have it.'],
      ['88%, then 96%', 'With the default of 40, one in eight right products was missing. With ef_search at 100 it is 96%, for 3 ms more.'],
      ['On the first of the month', 'In April it is only 93%, because the shop has doubled its range. The setting goes up to 140.'],
    ],
  },
})
