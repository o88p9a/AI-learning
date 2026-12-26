import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'what-changes',
    prompt: 'You add RAG to an assistant. What changes inside the language model?',
    options: [
      { text: 'Its weights are updated with your documents', why: 'That would be training. RAG leaves the model untouched.' },
      { text: 'Nothing, only the prompt it receives changes', why: 'Search picks passages and your code writes them into the prompt. You can swap the model without rebuilding the index.' },
      { text: 'It gains a direct connection to your database', why: 'The model never sees the database. Your code queries it and passes on text.' },
    ],
    answer: 1,
    section: 'idea',
  },
  {
    id: 'stale-api',
    prompt: 'An API changed last week. Without retrieval, what is the model most likely to do?',
    options: [
      { text: 'Describe the old version with confidence', why: 'It learned the old version from many examples and has no sign that anything changed.' },
      { text: 'Say that its knowledge is out of date', why: 'It might if you ask about dates, but nothing in the question warns it.' },
      { text: 'Return an error', why: 'A model always produces likely text. There is no lookup that could fail.' },
    ],
    answer: 0,
    section: 'problem',
  },
  {
    id: 'one-policy',
    prompt: 'A policy document was corrected this morning, but the assistant still quotes the old text. Where do you look first?',
    options: [
      { text: 'The instructions in the prompt', why: 'The model faithfully quoted what it was given. The passage itself was old.' },
      { text: 'The model’s training cutoff', why: 'The model is not answering from memory here. It was handed a passage.' },
      { text: 'The indexing pipeline', why: 'The index holds a copy. If the change was not extracted, chunked and embedded again, search returns the old copy.' },
    ],
    answer: 2,
    section: 'pipelines',
  },
  {
    id: 'small-handbook',
    prompt: 'You have one 60-page handbook that every employee may read. What should you try first?',
    options: [
      { text: 'Put the whole handbook in the prompt and cache it', why: 'At about 24,000 tokens it fits easily. There is no search to build, tune or debug.' },
      { text: 'Build a vector index with reranking', why: 'It could work, but it adds a search step that can miss, for text that fits in the prompt.' },
      { text: 'Fine-tune a model on the handbook', why: 'Fine-tuning is unreliable for facts and has to be repeated after every edit.' },
    ],
    answer: 0,
    section: 'choose',
  },
  {
    id: 'multiply',
    prompt: 'Search finds the right passage for 70% of questions. The model uses a found passage correctly 95% of the time. You can afford one project. Which helps most?',
    options: [
      { text: 'Switching to a stronger model', why: 'Even a perfect reader would lift you only from about 67% to 70%.' },
      { text: 'Improving search', why: 'You are at about 67%. Finding 90% instead of 70% would bring you to about 86%.' },
      { text: 'Either one, because the rates multiply', why: 'They do multiply, and that is why the weaker factor has more room to improve.' },
    ],
    answer: 1,
    section: 'limits',
  },
]
