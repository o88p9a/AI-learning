import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  stages: {
    who: 'A country builds a model for its own language',
    story: 'A university and the national library want an open model that writes the language well and knows the local laws. The numbers are typical, not from one project.',
    steps: [
      ['7 billion random numbers', 'They choose a known architecture, and a tokenizer built from the library’s books.'],
      ['Books, newspapers, web pages', 'Two months on 500 GPUs. Afterwards the model continues any newspaper article, but does not answer questions.'],
      ['40,000 conversations', 'Written by students and translated from open sets. Now it answers.'],
      ['Teachers compare answers', 'They prefer plain language and polite forms, so the model uses them more often.'],
      ['Exam questions', 'It practises on maths and law exams whose answers are known, and learns to work in steps.'],
      ['Released', 'Schools and ministries download the file. A new law from next year will not be in it.'],
    ],
  },
  cleaning: {
    who: 'One recipe page on its way into a training set',
    story: 'A crawler visits a cooking blog. Each step decides whether the page survives, and in which form.',
    steps: [
      ['The whole page', '240 KB of HTML with a recipe of 2 KB somewhere inside.'],
      ['Passed', 'The site has no adult content and no lists of private addresses.'],
      ['The recipe remains', 'Menus, adverts and the cookie banner are gone. The table of ingredients is kept as text.'],
      ['Two copies dropped', 'Two other sites had copied the recipe word for word. One version stays.'],
      ['Passed', 'It is ordinary prose. A page that repeats “best pasta best pasta” 300 times stops here.'],
      ['Score 0.81', 'Clear steps and complete sentences, so it is above the limit.'],
      ['One of many recipes', 'Web text is balanced with code, maths and other languages. The recipe becomes about 600 of trillions of tokens.'],
    ],
  },
  trainTiny: {
    who: 'A keyboard app learns from what a doctor types',
    story: 'The app trains a tiny model on the phone. Nothing leaves the device, and after some weeks it suggests the doctor’s own terms.',
    steps: [
      ['Day 1', 'After “pat”, it suggests “path” and “pattern”. The loss is high, because the doctor always writes “patient”.', 'loss 2.9'],
      ['Many small corrections', 'Every message gives new examples. Each night, while the phone charges, the model takes some steps.', 'loss 1.7'],
      ['Three weeks later', '“pat” now leads to “patient”, and “hyp” to “hypertension”.', 'loss 1.1'],
      ['Too fast is no help', 'A test version with a high learning rate forgot common words after one unusual email. The team went back to small steps.'],
    ],
  },
  trainStep: {
    who: 'A shop’s model learns to predict tomorrow’s bread sales',
    story: 'The same four steps train any model. This one has only a few weights, for the weekday, the weather and a local market.',
    steps: [
      ['120 loaves', 'The prediction for a rainy Saturday.'],
      ['Off by 30', 'The shop sold 90.'],
      ['The rain weight is too high', 'If it were a little lower, the prediction would have been closer. The Saturday weight matters less.'],
      ['A small change', 'The next rainy Saturday is predicted at 117, not 90, because one day may be a coincidence.'],
    ],
  },
  surprise: {
    who: 'A bank spots unusual log lines',
    story: 'A small model is trained on a year of normal server logs. At night it reads new lines and reports what surprises it.',
    steps: [
      ['An ordinary line', 'Every token is expected, so the average loss is low.', 'login ok user=4471 from=office   loss 0.3'],
      ['One odd word', 'The place has never appeared before. That token alone has a loss of 9.', 'login ok user=4471 from=warehouse-printer   loss 1.8'],
      ['A limit of 1.5', 'Set so that a normal night gives two or three reports.'],
      ['Somebody looks', 'Surprising does not mean dangerous. This time it was a new printer. In March it was a stolen password.'],
    ],
  },
  descent: {
    who: 'A delivery company tunes one number',
    story: 'The company predicts arrival times. One weight says how many minutes each stop adds. The first guess is 2 minutes, and the truth is near 6.',
    steps: [
      ['2 minutes per stop', 'Vans arrive much later than promised. The error is large and the slope is steep.'],
      ['3.4 minutes', 'A steep slope gives a big step.'],
      ['4.9, then 5.5', 'The closer it gets, the flatter the slope and the smaller the steps.'],
      ['Jumping past it', 'With a learning rate four times higher, the weight went from 2 to 10 and back again. Promises got worse every day.'],
    ],
  },
  mask: {
    who: 'A bank trains a model on its best chats',
    story: 'The bank has 5,000 chats in which an adviser helped well. The model should learn to write like the adviser, not like the customer.',
    steps: [
      ['The customer’s part', 'Read, but not scored. Otherwise the model would also learn to write angry questions in capitals.', 'WHY was I charged twice???'],
      ['The adviser’s part', 'Every token counts. The model is corrected wherever it would have written something else.', 'I see two payments of €40. One will be returned today.'],
      ['The end marker', 'Counts too, so the model learns to stop here and not to add a sales pitch.'],
      ['A mistake in the first run', 'The mask was shifted by one message. The model asked questions and never answered. Printing three masked examples would have shown it.'],
    ],
  },
  instructionSet: {
    who: 'A city collects examples for its assistant',
    story: 'The city wants a model that explains permits and waste collection. Five people work on the examples for a month.',
    steps: [
      ['3,000 real questions', 'From the call centre, with names and addresses removed.'],
      ['Clerks write answers', 'A strong model drafts them, and a clerk corrects each one.'],
      ['400 are thrown out', 'They named old fees, or answered a question nobody had asked.'],
      ['Some “I cannot help”', 'A tenth of the set shows when to pass a question on, for example in legal disputes.'],
      ['Three passes', 'More passes made it repeat the clerks’ sentences word for word.'],
    ],
  },
  rater: {
    who: 'A learning app rewards the wrong answers',
    story: 'Pupils can give a thumbs up. The company uses the thumbs to train its tutor, and test results get worse.',
    steps: [
      ['Two answers', 'One gives the solution. The other asks “What did you try first?”.'],
      ['Pupils like the solution', 'It gets a thumbs up in 8 out of 10 cases.'],
      ['The tutor changes', 'After a few rounds it hardly ever asks back. Nobody told it to. It followed the thumbs.'],
      ['Teachers compare instead', 'Now teachers choose which answer teaches more, and the tutor asks again.'],
    ],
  },
  rlhf: {
    who: 'A travel company teaches its assistant to be brief',
    story: 'Customers read replies on a phone, often at the gate. Long replies are no use there.',
    steps: [
      ['Two replies about a missed flight', 'One has 40 words with the next flight. One has 200 words with sympathy first.'],
      ['Agents pick the short one', '12 agents compare 6,000 pairs in two weeks.'],
      ['A model learns their taste', 'It gives the short reply 0.9 and the long one 0.3, and can now score replies nobody has compared.'],
      ['The assistant follows', 'Replies get shorter. A limit keeps them from shrinking to “See website”.'],
    ],
  },
  practice: {
    who: 'A team trains a model to write database queries',
    story: 'A query is easy to check: run it and compare the result with the known answer. The team has 10,000 questions with answers.',
    steps: [
      ['Straight to a query', 'At first the model answers at once. 4 out of 10 queries return the right rows.'],
      ['Some attempts look first', 'By chance, some attempts list the tables before writing. They succeed more often.'],
      ['Those become normal', 'Because only right results are rewarded, looking first spreads. 7 out of 10 are right.'],
      ['A shortcut appears', 'One version learned to return a fixed table that happened to match many tests. The team now also checks on a second, hidden database.'],
    ],
  },
  checkable: {
    who: 'One practice question for a query model',
    story: '“How many customers in Spain ordered twice or more in May?” The right answer is known: 214.',
    steps: [
      ['The question', 'With a test database that contains the answer.'],
      ['16 queries', 'Some count orders instead of customers, and some forget May.'],
      ['Three return 214', 'Each is run by a program in a few milliseconds.'],
      ['Those three count', 'Their choices, such as grouping by customer, become a little more likely. The other 13 become less likely.'],
    ],
  },
})
