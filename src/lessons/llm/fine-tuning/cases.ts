import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  ladder: {
    who: 'A newspaper wants headlines in its own style',
    story: 'The editors want five suggestions for each article. The team climbs one step at a time and measures after each.',
    steps: [
      ['60 articles', 'With the headline that was really printed. Two editors mark each suggestion as “usable” or not.'],
      ['34% usable', '“At most eight words, no question marks, name the place.”'],
      ['58% usable', 'Five articles with good headlines are added, one of them about a sad subject.'],
      ['61% usable', 'The section and the last three headlines on the topic are added, so nothing is said twice.'],
      ['74% usable', 'A stronger model. It shows that the task can be solved, but each headline costs eight times as much.'],
      ['76% usable, at a low price', 'A small model is trained on 8,000 articles with their printed headlines. It now does the work of the large one.'],
    ],
  },
  advice: {
    who: 'A chain of gyms describes its problem',
    story: 'Members ask the assistant about courses. The manager says: “It is wrong all the time. We have to train it.”',
    steps: [
      ['What goes wrong?', 'Out of 50 wrong replies, 41 name old course times. The model has never seen the current timetable.'],
      ['Missing facts, so look them up', 'The timetable changes weekly. Training would be out of date before it was finished.'],
      ['7 replies are too stiff', 'One sentence in the prompt and two examples fix that.'],
      ['2 are left', 'Nobody trains a model for two replies. The gym is done after three days instead of three months.'],
    ],
  },
  whichOne: {
    who: 'A railway sorts its wishes into three piles',
    story: 'Four teams want to use the same model. For each wish, the question is: what is missing?',
    steps: [
      ['“Say when the next train goes”', 'Facts that change by the minute. Look them up for each question.'],
      ['“Answer in the language of the question”', 'One line in the prompt.'],
      ['“Sort 300,000 complaints a month”', 'Always the same 20 topics, and years of sorted complaints as examples. A small trained model does it cheaply.'],
      ['“Write announcements like our speakers do”', 'Examples in the prompt came close, but not every time. With 2,000 recorded announcements, training makes it reliable.'],
    ],
  },
  twoTogether: {
    who: 'A garden centre’s assistant answers about a dead tree',
    story: 'The company has a warm, short way of writing. The model learned it from 1,500 old replies, but it did not learn any rules or orders from them.',
    steps: [
      ['“My lemon tree died!”', 'Bought five weeks ago, says the customer.'],
      ['Order and plant guarantee', 'The order says 21 May. The guarantee covers plants for a year, except for frost.'],
      ['In the house style', '“Oh no, sorry about your lemon tree! It is covered for a year, so bring a photo and we will replace it.”'],
      ['Date checked by code', '21 May plus one year is still ahead, so the promise may go out.'],
    ],
  },
  lora: {
    who: 'A software company trains one model for six customers',
    story: 'Each customer wants reports in its own style. Six complete copies of an 8-billion model would take 96 GB of memory.',
    steps: [
      ['One frozen model', '16 GB, shared by all customers.'],
      ['Six small patches', 'Each customer’s adapter was trained on 800 of its reports and is a file of about 60 MB.'],
      ['Chosen per request', 'A request from customer 4 uses adapter 4. The next one, from customer 2, uses adapter 2 on the same GPU.'],
      ['A customer leaves', 'Its adapter is deleted, and with it everything that was learned from its reports.'],
    ],
  },
  passThrough: {
    who: 'The word “revenue” in customer 4’s report',
    story: 'Customer 4 always writes “sales” where others write “revenue”. This is how its adapter makes that change.',
    steps: [
      ['The current token', '4,096 numbers, the same for every customer.'],
      ['Through the narrow strip', 'A few numbers are left. One of them now means, roughly: “a word for income is due”.'],
      ['Through the wide strip', 'Back to 4,096 numbers that push towards “sales”.'],
      ['Added to the frozen result', 'The model still knows what revenue is. Its first choice is now “sales”.'],
    ],
  },
  badRows: {
    who: 'An airline trains a model to sort feedback',
    story: 'The first version is right 97% of the time in the test and 81% in real life. The team looks through the training data.',
    steps: [
      ['Two teams, two rules', '“Seat was broken” is “comfort” in Madrid and “technical” in Oslo. The model picks one or the other at random.'],
      ['Names and booking codes', '600 rows contain them. They are removed before the next run, because the model might repeat them.'],
      ['The same message twice', '9% of the test rows were also in the training set. That explains the 97%.'],
      ['Smaller and better', 'After cleaning, 7,000 of 12,000 rows are left. The test now says 90%, and so does real life.'],
    ],
  },
  prepareData: {
    who: 'The airline builds the set again, properly',
    story: 'The goal is a small model that sorts feedback into 14 topics.',
    steps: [
      ['12,000 messages', 'From passengers who agreed that their feedback may be used.'],
      ['5,000 fewer', 'Duplicates, empty messages and rows with a label that no longer exists are dropped. Names are blacked out.'],
      ['One page of rules', '“A broken seat is always technical.” Two people label the same 300 rows and agree on 93%.'],
      ['March is kept aside', 'All messages from March are for testing only, so no passenger appears on both sides.'],
      ['500, 2,000, then 6,000 rows', 'From 2,000 to 6,000 the result hardly improves. The next step is better rules and not more rows.'],
    ],
  },
  overfit: {
    who: 'A theatre trains a model to write its programme notes',
    story: 'It has only 140 old texts. Somebody lets the training run over the weekend.',
    steps: [
      ['After 2 rounds', 'The texts start to sound like the theatre.'],
      ['After 4 rounds', 'The best score on 20 texts that were kept aside.'],
      ['After 30 rounds', 'The model knows the 140 texts by heart. A note about a new comedy contains a whole sentence about a Hamlet from 2019.'],
      ['Go back to round 4', 'It had been saved. Next time, the training stops by itself when the score on the 20 texts gets worse twice in a row.'],
    ],
  },
  release: {
    who: 'The airline replaces its feedback sorter',
    story: 'The old sorter is a careful prompt on a large model. The new one is a small trained model.',
    steps: [
      ['Six saved versions', 'One after each round.'],
      ['Round 3', 'It has the lowest loss on the messages from March.'],
      ['90% against 88%', 'The careful prompt reaches 88% on the same messages. The new model is slightly better and costs a twentieth.'],
      ['Something was lost', 'It no longer says “unclear” for empty complaints. 200 such rows are added, and training runs again.'],
      ['5%, 25%, 100%', 'Over three weeks, with a daily look at messages that were sorted by hand afterwards.'],
    ],
  },
})
