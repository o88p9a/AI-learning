import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'every-page-matches',
    prompt:
      'Questions about “support” return almost every page of the website. What do you check first?',
    options: [
      {
        text: 'Whether the menu, which contains the word “Support”, was indexed with each page',
        why: 'Text that repeats on every page matches everywhere and answers nothing. Look at the extracted text of a few pages.',
      },
      {
        text: 'Whether the embedding model is too small',
        why: 'It would embed the same menu text. Look at what goes in before you change the model.',
      },
      {
        text: 'Whether to return more results',
        why: 'You would only get more pages with the same menu.',
      },
    ],
    answer: 0,
    section: 'remove',
  },
  {
    id: 'ninety-percent',
    prompt:
      'Two pages are 90% identical. One covers Germany, the other Austria. What should happen?',
    options: [
      {
        text: 'Merge them automatically, since 90% is above any sensible threshold',
        why: 'The remaining 10% are the facts that differ. One country’s rule would disappear.',
      },
      {
        text: 'Keep both, and make sure that each one names its country in the title and the text',
        why: 'They look alike but answer different questions. Naming the country helps search to tell them apart.',
      },
      {
        text: 'Delete the older one',
        why: 'Age does not matter here. Both rules are valid, each in its own country.',
      },
    ],
    answer: 1,
    section: 'duplicates',
  },
  {
    id: 'follow-the-sources',
    prompt:
      'Your prompt says “Answer only from the sources”. An outdated page is still in the index. What happens?',
    options: [
      {
        text: 'The model notices that the page is old and ignores it',
        why: 'It often cannot tell, and in tests a date alone hardly changed the answers.',
      },
      {
        text: 'The model combines the page with what it learned in training',
        why: 'You told it not to. Even without that rule, models often give up a right answer when a source contradicts it.',
      },
      {
        text: 'The model repeats the old rule and cites it properly',
        why: 'It does exactly what you asked. The mistake has to be fixed in the content, by retiring the page.',
      },
    ],
    answer: 2,
    section: 'conflicts',
  },
  {
    id: 'cut-up-page',
    prompt: 'Which sentence still makes sense when search returns it alone?',
    options: [
      {
        text: '“As mentioned above, this only applies to larger plans.”',
        why: 'What is “this”, and what was above? The reader of a passage cannot know.',
      },
      {
        text: '“On the Business plan, a file can be up to 10 GB.”',
        why: 'It names the plan, the thing and the number. It can be found and quoted without the rest of the page.',
      },
      {
        text: '“The limit will be raised shortly.”',
        why: 'Which limit, to how much, and when? In a year it will still say “shortly”.',
      },
    ],
    answer: 1,
    section: 'write',
  },
  {
    id: 'missing-label',
    prompt:
      'You start to filter by product. Suddenly some questions that worked return nothing. What is the most likely cause?',
    options: [
      {
        text: 'Some pages have no product or the wrong one',
        why: 'A filter removes them completely, however well they match. Check labels on a sample before you filter by them.',
      },
      {
        text: 'Filters make the search slower',
        why: 'That would delay the results, not remove them.',
      },
      {
        text: 'The model does not understand products',
        why: 'The page never reaches the model. It was filtered out before.',
      },
    ],
    answer: 0,
    section: 'metadata',
  },
  {
    id: 'lost-agent',
    prompt:
      'An agent browses your knowledge base and opens 14 pages to answer a simple question. What helps most?',
    options: [
      {
        text: 'A model with a larger context window',
        why: 'Then it can open even more wrong pages before it gives up.',
      },
      {
        text: 'Fewer folders, with more pages in each',
        why: 'The agent still would not know what is inside a page before opening it.',
      },
      {
        text: 'An index with one line per page that says which questions it answers',
        why: 'The agent chooses from descriptions instead of trying doors. People profit from it too.',
      },
    ],
    answer: 2,
    section: 'map',
  },
]
