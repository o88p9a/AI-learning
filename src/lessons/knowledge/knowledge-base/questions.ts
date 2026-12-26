import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'pile-of-files',
    prompt:
      'A team indexes its whole shared drive in a day. Search works, but many answers are wrong. What did they most likely skip?',
    options: [
      {
        text: 'A larger language model',
        why: 'It would explain the wrong page more elegantly. The mistakes are in what it is given.',
      },
      {
        text: 'Curation: removing drafts and copies, and choosing the current version',
        why: 'A drive holds every version of everything. Search returns what matches, not what is valid, so someone has to decide that first.',
      },
      { text: 'A faster index', why: 'Speed does not change which pages are found.' },
    ],
    answer: 1,
    section: 'what',
  },
  {
    id: 'which-source',
    prompt:
      'You have 40 test questions. The help centre answers 14. Which source do you connect next?',
    options: [
      {
        text: 'The one with the most documents',
        why: 'Size says nothing about your questions. A large source often repeats what you have and adds noise.',
      },
      {
        text: 'The one with the easiest API',
        why: 'Effort matters, but an easy source that answers nothing new is wasted effort.',
      },
      {
        text: 'The one that answers most of the 26 questions that are still open',
        why: 'Count only what is new. A source with 12 answers that you already have adds nothing.',
      },
    ],
    answer: 2,
    section: 'questions',
  },
  {
    id: 'live-number',
    prompt: 'People ask “How many licences do we have left?” Where should the answer come from?',
    options: [
      {
        text: 'A tool that asks the licence system',
        why: 'The number changes all the time. The knowledge base can explain what counts as a licence, and the tool supplies the number.',
      },
      {
        text: 'A page that is updated every night',
        why: 'It is wrong for most of the day, and nobody can tell from the answer.',
      },
      {
        text: 'The instructions in every prompt',
        why: 'That costs tokens in every request, and the number would be just as old.',
      },
    ],
    answer: 0,
    section: 'form',
  },
  {
    id: 'small-base',
    prompt:
      'Your knowledge base has 120 pages, about 48,000 tokens. Everyone may read all of it, and it changes once a week. What do you build first?',
    options: [
      {
        text: 'A vector database with hybrid search and reranking',
        why: 'That is a lot to run for 120 pages, and it adds a way to miss the right one.',
      },
      {
        text: 'A fine-tuned model that knows the pages',
        why: 'Training is a poor way to store facts, and you would have to repeat it every week.',
      },
      {
        text: 'A prompt that contains all of it, with caching',
        why: 'It fits, permissions do not matter, and it rarely changes. You can add search when it grows.',
      },
    ],
    answer: 2,
    section: 'size',
  },
  {
    id: 'first-weeks',
    prompt: 'What is the best first step for a company-wide knowledge base?',
    options: [
      {
        text: 'Connect all twelve systems, then ask teams to test',
        why: 'After months of connector work you find out that half the content was not usable.',
      },
      {
        text: 'Export one source by hand and test it with one team’s real questions',
        why: 'In days you know whether the content answers the questions. Then you automate the steps that worked.',
      },
      {
        text: 'Write a complete structure of topics for the whole company',
        why: 'You would design it without knowing what people ask. Let the structure grow from the questions.',
      },
    ],
    answer: 1,
    section: 'first',
  },
  {
    id: 'buying',
    prompt:
      'You buy a managed knowledge base with connectors and permissions. What is still your job?',
    options: [
      {
        text: 'Deciding which content is right, current and missing',
        why: 'A service moves and searches text. It cannot know which of two rules your company follows.',
      },
      {
        text: 'Nothing, once the connectors run',
        why: 'Then every old draft and contradiction in your systems becomes a possible answer.',
      },
      { text: 'Building the search index', why: 'That is the part these services include.' },
    ],
    answer: 0,
    section: 'buy',
  },
]
