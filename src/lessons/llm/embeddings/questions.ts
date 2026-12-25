import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'opposites',
    prompt: 'A support search ranks “How do I enable alerts?” high for the question “How do I disable alerts?”. Why?',
    options: [
      { text: 'The vector store is out of date', why: 'Fresh vectors would show the same behaviour.' },
      { text: 'Opposites are used in similar sentences, so their vectors are close', why: 'Embeddings measure how alike texts are in use, not whether they agree.' },
      { text: 'Cosine similarity ignores the word order', why: 'The order is the same in both sentences. The issue is that “enable” and “disable” are neighbours.' },
    ],
    answer: 1,
    section: 'similarity',
  },
  {
    id: 'new-model',
    prompt: 'You switch to a better embedding model for new documents and for queries. Old documents keep their vectors. What happens?',
    options: [
      { text: 'Old documents are ranked almost at random', why: 'Each model has its own space, so comparing across models is meaningless, even when the lengths match.' },
      { text: 'Old documents rank slightly lower', why: 'There is no small, steady penalty. The scores mean nothing.' },
      { text: 'Nothing, because cosine similarity normalises the vectors', why: 'It removes length, not the difference between two spaces.' },
    ],
    answer: 0,
    section: 'search',
  },
  {
    id: 'bank',
    prompt: 'In which step does a transformer tell a river bank from a savings bank?',
    options: [
      { text: 'In the tokenizer, which gives them different numbers', why: 'Both are the same token, so they get the same number.' },
      { text: 'In the embedding table, which has a row for each meaning', why: 'There is one row per token, not per meaning.' },
      { text: 'In the layers, which mix in information from the other words', why: 'The vector starts identical and separates as attention brings in the context.' },
    ],
    answer: 2,
    section: 'context',
  },
  {
    id: 'token-order',
    prompt: 'Token 5000 and token 5001 are next to each other in the vocabulary. What does that say about their meaning?',
    options: [
      { text: 'Nothing', why: 'The numbers are labels. Meaning is in the rows, and neighbouring rows can be completely different.' },
      { text: 'They are close in meaning', why: 'Closeness is measured between the vectors, not between the token numbers.' },
      { text: 'They appear equally often', why: 'Lower numbers do tend to be more frequent, but that tells you nothing about meaning.' },
    ],
    answer: 0,
    section: 'lookup',
  },
  {
    id: 'exact-code',
    prompt: 'Users paste error codes such as “E4031-B” and semantic search returns unrelated pages. What is the best fix?',
    options: [
      { text: 'Use vectors with more dimensions', why: 'An arbitrary code carries little meaning, however many dimensions there are.' },
      { text: 'Raise the similarity threshold', why: 'You would return fewer wrong pages, but still not the right one.' },
      { text: 'Add keyword search next to it', why: 'Exact strings are what keyword search is good at. Combining both is common in production.' },
    ],
    answer: 2,
    section: 'search',
  },
]
