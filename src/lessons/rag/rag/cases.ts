import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  openBook: {
    who: 'A new employee asks about parental leave',
    story: 'The company’s rules are on the intranet. The model has never seen them, but it has seen thousands of other companies’ rules.',
    steps: [
      ['Without the page', '“You can usually take up to 12 weeks.” It sounds official and describes some other company.'],
      ['Search the intranet', 'The page “Parental leave” from this January is found.', 'Parents get 20 weeks on full pay. Tell HR 8 weeks before.'],
      ['The model reads it', 'Page and question go into the same prompt.'],
      ['With the page', '“You get 20 weeks on full pay. Tell HR at least 8 weeks before.” The page is linked below.'],
    ],
  },
  fromMemory: {
    who: 'A pharmacy sorts the questions its assistant gets',
    story: 'For a week, the pharmacist notes which questions the model could answer by itself.',
    steps: [
      ['“What does ibuprofen do?”', 'From memory. It is in thousands of texts, and they agree.'],
      ['“Is it cheaper at your shop?”', 'Look it up. Prices are private and change.'],
      ['“Was this syrup recalled?”', 'Look it up. The recall was last week, and the model would answer that the syrup is fine.'],
      ['The rule', 'General knowledge may come from memory. Anything about stock, prices, recalls or a customer always comes from a source.'],
    ],
  },
  madeUp: {
    who: 'A visitor asks a museum’s chat for the group price',
    story: 'The chat has no access to the museum’s price list yet.',
    steps: [
      ['It has read many price lists', 'Most museums give groups 10 to 20% off, from 10 people.'],
      ['“We are 14 people”', 'The question looks like thousands of others.'],
      ['“Groups of 10 or more pay €9”', 'A typical rule with a typical price. Nothing in the process asks whether this museum has group prices at all.'],
      ['The visitor believes it', 'At the desk they learn that there is no group price. The next version of the chat reads the price list first.'],
    ],
  },
  startToFinish: {
    who: 'A tenant asks about a pet',
    story: 'A housing association answers from its house rules, 60 pages in all.',
    steps: [
      ['“Can I get a dog?”', 'Arrives as plain text, at half past ten at night.'],
      ['Two passages found', 'House rules, section 12 “Animals”, and section 3 “Shared garden”.', 'Dogs need written permission. Cats and small animals do not.'],
      ['Rules, passages, question', 'All in one prompt of about 900 tokens.'],
      ['“Yes, with written permission”', '“Send a short request to the office. In the shared garden the dog has to be on a lead.” Both sections are linked.'],
    ],
  },
  describeCase: {
    who: 'Three teams in one company choose',
    story: 'The same company, the same model, and three different answers.',
    steps: [
      ['The canteen', 'One page of menus and allergens. It goes into every prompt as it is, and no search is needed.'],
      ['The sales team', '90 pages of product sheets, 60,000 tokens, the same for everybody. They fit in the prompt, and caching makes them cheap.'],
      ['The legal team', '14,000 contracts, and each lawyer may see only some of them. RAG, with the access rights as a filter.'],
      ['A year later', 'Sales now has 1,400 sheets. The team moves to RAG when the prompt gets slow and expensive.'],
    ],
  },
  hundredQuestions: {
    who: 'A bank tests its assistant with 100 real questions',
    story: '74 answers are right. The team wants to try a larger model. First it checks where the other 26 went wrong.',
    steps: [
      ['Search missed 19', 'The right page never reached the model. No model, however large, could have answered.'],
      ['The model misread 7', 'The page was there. In four cases an older version of the same page was there as well.'],
      ['Search first', 'Customers say “card stolen” and the pages say “loss of payment card”. Adding keyword and meaning search brings back 13 of the 19.'],
      ['Then the old pages', 'Removing them fixes 4 more. The result is 91, with the same model as before.'],
    ],
  },
  whichHalf: {
    who: 'One wrong answer at the bank',
    story: '“How much does a replacement card cost?” The assistant said €10. Right would be free of charge.',
    steps: [
      ['Yes', 'The page “Card fees” says that a first replacement is free.'],
      ['Yes', 'The passage is there, and complete.'],
      ['Yes, in 31st place', 'Above it are 30 passages about other card fees.'],
      ['No', 'Only the first 10 went into the prompt, and one of them named €10 for express delivery. This is the cause.'],
      ['It could not', 'The model used the only price it saw. The team adds a reranker, and the passage moves up to second place.'],
    ],
  },
})
