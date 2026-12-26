import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'which-metric',
    prompt: 'You compare two ways of chunking for the first search stage, which passes 100 candidates to a reranker. Which number do you watch?',
    options: [
      { text: 'Precision at 100', why: 'With a handful of relevant passages it is close to zero for both. Sorting out the rest is the reranker’s job.' },
      { text: 'Recall at 100', why: 'This stage only has to make sure that the right passage is somewhere in the list.' },
      { text: 'Reciprocal rank', why: 'The position within the 100 hardly matters, because the reranker sorts them again.' },
    ],
    answer: 1,
    section: 'measure',
  },
  {
    id: 'faithful-wrong',
    prompt: 'An answer has perfect faithfulness, but users say it is wrong. How can that be?',
    options: [
      { text: 'The passage it relies on is outdated or belongs to another product', why: 'Faithfulness only compares the answer with the passages. It says nothing about whether the passages are right.' },
      { text: 'The grading model must have made a mistake', why: 'Possible, but there is no need to assume it. A perfect score fits with a wrong passage.' },
      { text: 'The model ignored the passages', why: 'Then its claims would lack support, and faithfulness would be low.' },
    ],
    answer: 0,
    section: 'judge',
  },
  {
    id: 'position-37',
    prompt: 'The right passage is at position 4 after reranking and in the prompt. The answer says “the documents do not mention this”. Where do you look?',
    options: [
      { text: 'The embedding model', why: 'Search did its job, since the passage was found.' },
      { text: 'The reranker', why: 'Position 4 was good enough to reach the prompt.' },
      { text: 'The prompt, the other passages and the model', why: 'Everything up to the prompt worked. Check for contradictions, too much noise, or a rule that makes the model decline too quickly.' },
    ],
    answer: 2,
    section: 'diagnose',
  },
  {
    id: 'feels-slow',
    prompt: 'Users say the assistant is slow. The first word appears after five seconds, once the full answer has been written. What helps most?',
    options: [
      { text: 'Show the answer while it is being written', why: 'The first word then appears after one or two seconds, and people start reading. The total time stays the same.' },
      { text: 'Tune the vector index', why: 'Search takes tens of milliseconds. Even at zero, nobody would notice.' },
      { text: 'Skip the reranker', why: 'It saves about 150 ms and makes the answers worse.' },
    ],
    answer: 0,
    section: 'speed',
  },
  {
    id: 'cached-answer',
    prompt: 'Search filters by permission correctly. To save money, you add a cache keyed by the question text. What is the problem?',
    options: [
      { text: 'Two users rarely type exactly the same question', why: 'That limits the saving, but it is not dangerous.' },
      { text: 'A user can receive an answer built from documents they may not read', why: 'The first person’s permissions shaped the stored answer. Include the user’s groups in the key, or do not cache answers.' },
      { text: 'Cached answers have no citations', why: 'They can be stored with the answer.' },
    ],
    answer: 1,
    section: 'access',
  },
  {
    id: 'count-tickets',
    prompt: 'Users ask “How many tickets mentioned login problems last month?” and get different numbers each time. What is the right fix?',
    options: [
      { text: 'Return more passages, so that all tickets fit in', why: 'With thousands of tickets they never all fit, and models count unreliably.' },
      { text: 'Build a knowledge graph of all tickets', why: 'A graph helps with themes and connections. Counting needs a query.' },
      { text: 'Send such questions to a database query', why: 'Search returns the best matches, not all of them. A database counts exactly.' },
    ],
    answer: 2,
    section: 'patterns',
  },
]
