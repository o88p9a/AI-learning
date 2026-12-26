import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'exists-first',
    prompt:
      'The assistant cannot say whether a workspace can move to another region. What do you check first?',
    options: [
      {
        text: 'Whether any page contains the answer',
        why: 'If nobody wrote it down, all work on search and prompts is wasted. This check takes a minute.',
      },
      {
        text: 'Whether the reranker placed the page too low',
        why: 'That comes later. First make sure there is a page to rank.',
      },
      {
        text: 'Whether the prompt is strict enough',
        why: 'A strict prompt makes it say “I don’t know”, which is already the right answer here if no page exists.',
      },
    ],
    answer: 0,
    section: 'coverage',
  },
  {
    id: 'same-average',
    prompt:
      'A new version of your knowledge base passes 46 of 50 questions, like the one before. Is it safe to publish?',
    options: [
      {
        text: 'Yes, the score did not fall',
        why: 'The total can hide one question that was fixed and another that broke.',
      },
      {
        text: 'No, 46 of 50 is too low',
        why: 'The live version has the same score. What matters is what changed.',
      },
      {
        text: 'Only after comparing question by question',
        why: 'Look at the ones that worked before and fail now. One broken question about permissions outweighs several fixed ones.',
      },
    ],
    answer: 2,
    section: 'gate',
  },
  {
    id: 'renewal-date',
    prompt:
      '“When does my plan renew?” is the most frequent question without an answer. What do you do?',
    options: [
      {
        text: 'Write a page about renewal dates',
        why: 'It could explain the rule, but the customer wants their own date.',
      },
      {
        text: 'Give the assistant a tool that looks up the customer’s plan',
        why: 'The answer is data, different for each customer. The knowledge base explains it, and the tool supplies the date.',
      },
      {
        text: 'Add more synonyms to the billing page',
        why: 'The page would be found more often and still not contain the date.',
      },
    ],
    answer: 1,
    section: 'gaps',
  },
  {
    id: 'too-many-pages',
    prompt:
      'A team of two should review 3,000 pages twice a year and cannot keep up. What helps most?',
    options: [
      {
        text: 'Change the review interval to three years',
        why: 'The dates would look fine while the pages go wrong.',
      },
      {
        text: 'Let a model confirm that the pages are right',
        why: 'It can find contradictions between pages, but it does not know what has changed in the real world.',
      },
      {
        text: 'Archive what nobody reads, and tie the rest to events such as releases',
        why: 'Fewer pages need less care, and an event says exactly which ones to look at.',
      },
    ],
    answer: 2,
    section: 'freshness',
  },
  {
    id: 'page-returns',
    prompt: 'A deleted page disappears from the index, but it is back a week later. What happened?',
    options: [
      {
        text: 'It was still in the raw copy, and the pipeline ran again',
        why: 'A deletion has to reach every stage. A list of deleted ids that each run checks prevents this.',
      },
      {
        text: 'The embedding model remembered it',
        why: 'Embedding models store nothing about your documents.',
      },
      {
        text: 'Search results were cached',
        why: 'A cache can delay the disappearance, but it does not put a page back in the index.',
      },
    ],
    answer: 0,
    section: 'removal',
  },
  {
    id: 'agent-learns',
    prompt:
      'You want an agent to learn from customer chats and extend the knowledge base. What is the safest useful setup?',
    options: [
      {
        text: 'It writes pages directly, and a second model checks them',
        why: 'The second model has no better source of truth. A confident false claim passes both.',
      },
      {
        text: 'It drafts pages, and the owner of the topic confirms the facts',
        why: 'Chats show what is missing. Whether the answer is right has to come from someone who knows.',
      },
      {
        text: 'It writes directly, but only for topics without a page',
        why: 'These are the topics where nothing contradicts a false claim.',
      },
    ],
    answer: 1,
    section: 'agents',
  },
]
