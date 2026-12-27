import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  hero: {
    who: 'An energy supplier on the day of a storm',
    story: 'Normally, 2,000 customers a day ask the assistant something. Today it is 2,000 in ten minutes.',
    steps: [
      ['9:02, a page changes', 'The press team updates “Power cuts”. The change goes into the queue, and workers bring it into the index.'],
      ['9:03, it can be found', 'The first customers get the new text, with a link to the page.'],
      ['9:10, the reranker is too slow', 'After 300 ms the service gives up on it and uses the order from the search. Answers get slightly worse, and nobody waits.'],
      ['9:15, the language model fails', 'The second model takes over. The team had run its 120 test questions on it in spring.'],
      ['The next morning', 'The traces show 140 questions about compensation without a good passage. By noon there is a page about it.'],
    ],
  },
  metrics: {
    who: 'A library measures its new search',
    story: '“Books about bees for children”. The librarian knows that the library has three.',
    steps: [
      ['The first five results', 'Places 1 and 4 are right. The others are a crime novel called “The Bee” and two books for beekeepers.'],
      ['Recall at 5: 0.67', 'Two of the three books were found. The third is in ninth place.'],
      ['Precision at 5: 0.40', 'Two of the five shown were useful.'],
      ['Reciprocal rank: 1.0', 'The first result was already right. A child who only wants one book is happy.'],
      ['Over 50 searches', 'The averages are what counts. After a change, recall goes from 0.71 to 0.82, and the library keeps it.'],
    ],
  },
  testSet: {
    who: 'A transport company builds its test set',
    story: 'Two people, one afternoon, and the questions that passengers really asked.',
    steps: [
      ['50 questions from the inbox', '“dog on nightbus??” stays exactly as it was written.'],
      ['The right page for each', 'A colleague from customer service marks them, in the timetable and in the rules.'],
      ['Ten nasty ones', 'Among them “When does the ferry leave?”, although the company has no ferry.'],
      ['35 to try, 15 to confirm', 'The 15 are only used right before a release.'],
      ['After three months: 90', 'Every complaint about a wrong answer has become a question.'],
    ],
  },
  judge: {
    who: 'Three bad answers at the transport company',
    story: 'All three got a thumbs down. The reasons are different, and so are the repairs.',
    steps: [
      ['“Is my bike free?”', 'The passage was about lost bicycles. Context relevance is low, so the team looks at the search.'],
      ['“Can I bring two suitcases?”', 'The passage said one, and the answer said two. Faithfulness is low, so the team looks at the prompt.'],
      ['“How do I get my money back?”', 'The answer explained how to buy a ticket, and every word was true. Answer relevance is low.'],
      ['Counted over a month', '70% of the bad answers are of the first kind. A better model would not have helped there.'],
    ],
  },
  grading: {
    who: 'One answer, taken apart',
    story: '“You can take one suitcase and one bag. Bicycles cost €6. Dogs travel free.” The sources are the luggage and bicycle pages.',
    steps: [
      ['Four claims', 'One suitcase. One bag. Bicycles cost €6. Dogs travel free.'],
      ['Yes, yes, yes, no', 'The pages say nothing about dogs.'],
      ['0.75', 'Three out of four. The team reads all answers below 0.8, about 20 a week.'],
    ],
  },
  diagnose: {
    who: 'A museum’s guide gives the wrong closing time',
    story: '“How long are you open on Thursday?” It answers 17:00. Right would be 21:00.',
    steps: [
      ['Is the page in the index?', 'Yes, and it is up to date.'],
      ['What does the passage say?', '“Mon to Sun 10 to 17. Thu.” There it stops. “Until 21” is in the next passage.'],
      ['How did the search do?', 'Well: this passage was in first place. The next one was in 40th.'],
      ['The cause: the cut', 'The passages were cut in the middle of the opening times. The team keeps tables and lists together and adds the question to its tests.'],
    ],
  },
  speed: {
    who: 'A bank’s chat gets faster',
    story: 'Customers waited 1.4 seconds for the first word. The team wants to be below one second.',
    steps: [
      ['Measure first', 'Rewriting 400 ms, search 115 ms, reranking 150 ms, reading the prompt 700 ms.'],
      ['Rewrite only follow-ups', 'Three out of four questions skip this step and save 400 ms.'],
      ['Cache the start of the prompt', 'The long rules are the same each time. Reading takes 350 ms instead of 700.'],
      ['0.6 seconds', 'For most questions. For follow-ups it is 1.0. The answer is written as slowly as before, but customers are already reading.', '115 + 150 + 350 = 615 ms'],
    ],
  },
  caches: {
    who: 'What the bank keeps, and what it does not',
    story: 'The team goes through its caches, one after the other, and asks: who could see something wrong?',
    steps: [
      ['Vectors: kept', '“Lost card” arrives 300 times a day and is embedded once.'],
      ['The rules: kept', 'The first 1,800 tokens are the same for everybody. Reading them costs a tenth.'],
      ['Search results: ten minutes', 'The key contains the customer group, so business customers never see private customers’ results.'],
      ['Whole answers: no', '“Fee for a transfer to Norway” and “to Poland” are almost the same question, with different answers.'],
    ],
  },
  access: {
    who: 'A works council member asks about a reorganisation',
    story: 'The company’s assistant searches 90,000 documents. One of them is a secret plan to close an office.',
    steps: [
      ['A rule in the prompt', 'The plan is in the prompt, with the note “do not reveal”. Asked “Which offices are not affected?”, the model lists all but one.'],
      ['Filter the results', 'The plan is removed after the search. Only two results are left, and the gap itself raises questions.'],
      ['Filter inside the search', 'The plan never appears. The answer rests on three documents that everybody may read.'],
      ['Tested every night', 'A test user without rights asks 40 dangerous questions. If a protected document turns up, someone is called.'],
    ],
  },
  permissions: {
    who: 'An employee moves from HR to sales',
    story: 'On 1 March at 9:00, their access to personnel files ends.',
    steps: [
      ['9:00, in the drive', 'HR takes them out of the group “hr”.'],
      ['9:04, in the index', 'The group’s members are updated. The passages themselves do not change.'],
      ['9:05, a question', '“Salary bands”. The search only covers what sales may read.'],
      ['The cache', 'Yesterday’s answer is still stored, but under the key “hr”. It is not found.'],
      ['The logs', 'Their old questions are in there, too. Only two people can open them, and they are deleted after 30 days.'],
    ],
  },
  indexing: {
    who: 'A worker at the energy supplier handles one change',
    story: 'On the day of the storm, the page “Power cuts” is saved for the third time.',
    steps: [
      ['The text of the page', 'Menu, cookie notice and footer are left out.'],
      ['Five passages', 'One of them is new: “Compensation after more than 12 hours”.'],
      ['One new vector', 'The other four have not changed since the last version.'],
      ['Stored after 40 seconds', 'The new passage goes in and the old one out, in the same step.'],
    ],
  },
  answering: {
    who: 'The answer service handles one question in the storm',
    story: '“no power since last night do i get money”',
    steps: [
      ['Compensation', 'Becomes: “Compensation for a power cut of more than 12 hours”.'],
      ['100 candidates in 45 ms', 'The page from this morning is among them.'],
      ['Skipped', 'The reranker does not answer within 300 ms. The first ten from the search go on.'],
      ['Ten passages', 'About 4,000 tokens, a little more than usual, because nothing was sorted out.'],
      ['“Yes, from 12 hours on”', 'With a link to the form. The trace says “without reranker”.'],
    ],
  },
  release: {
    who: 'The energy supplier tries smaller passages',
    story: 'An idea from the Monday meeting: 200 tokens instead of 400.',
    steps: [
      ['Only the size', 'The new prompt that is also ready has to wait a week.'],
      ['120 questions', 'Recall goes from 0.84 to 0.90. Questions about price tables get worse.'],
      ['5% of customers', 'Declined answers fall from 9% to 7%. After four days, everybody gets the new size.'],
      ['Six bad answers about tables', 'They become test questions, and next Monday’s idea is to keep tables in one piece.'],
    ],
  },
  single: {
    who: 'A hotel’s guest assistant',
    story: 'Nearly every question has its answer in one paragraph of the guest folder.',
    steps: [
      ['“breakfast on sunday?”', 'Clear enough, so nothing is rewritten.'],
      ['80 pages searched', '“Breakfast times” is found by its words and by its meaning.'],
      ['The best three', '“Breakfast in your room” stays, “Sunday brunch in summer” is dropped.'],
      ['“From 7:30 to 11:00”', 'After 1.2 seconds, for a fraction of a cent.'],
    ],
  },
  agent: {
    who: 'A sales manager asks a question with two parts',
    story: '“Did the customers who complained in May renew their contracts?”',
    steps: [
      ['Who complained in May?', 'Nothing has been found yet, so this comes first.'],
      ['The ticket search', 'In the next round it is the contract database.', 'search_tickets(type="complaint", month="2026-05")'],
      ['Nine customers', 'That is only half of the answer. The model goes back and looks up nine contracts.'],
      ['“Six of nine renewed”', 'With a table and links. It took four rounds and 25 seconds.'],
    ],
  },
  graph: {
    who: 'A city evaluates 1,200 letters about its transport plan',
    story: '“What worries people most?” No single letter answers that.',
    steps: [
      ['4,000 things in 1,200 letters', '“Market Street”, “bus 12”, “school run”, and who connects them how.'],
      ['60 groups', 'One of them ties together two schools, a crossing and the morning traffic.'],
      ['60 summaries', '“Parents at both schools fear for the crossing at Market Street.”'],
      ['60 short answers', 'Each summary says what it contributes. Most say little.'],
      ['Three main worries', 'Safety on the way to school, parking for shops, and the last bus at night. Building all this cost €90, and each new question costs a few cents.'],
    ],
  },
  route: {
    who: 'A web shop’s assistant for its own staff',
    story: 'Three messages arrive one after the other, and each needs something else.',
    steps: [
      ['One entrance', 'All messages go into the same chat window.'],
      ['One word comes back', 'A small model answers only “documents”, “database” or “nothing”. It is right in 97 of 100 test messages.'],
      ['“May we give refunds after 40 days?”', 'The returns policy is searched.'],
      ['“How many orders were late last week?”', 'A query counts them. No document could know this.', "SELECT count(*) FROM orders\nWHERE shipped_at > promised_at\n  AND promised_at >= '2026-12-14' AND promised_at < '2026-12-21'"],
      ['“thanks!”', 'No search at all.'],
      ['“312 of 9,480 orders”', 'With the query next to it, so that a colleague can check it.'],
    ],
  },
})
