import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'part-number',
    prompt: 'Technicians search for part numbers such as “XR-2207-B”. Vector search returns similar-looking but wrong parts. What helps most?',
    options: [
      { text: 'An embedding model with more dimensions', why: 'A part number carries no everyday meaning, so more dimensions do not make it more distinct.' },
      { text: 'Adding keyword search', why: 'It matches the exact string. As it is a rare word, BM25 also gives it a very high score.' },
      { text: 'Larger chunks', why: 'More text around the number makes its share of the vector even smaller.' },
    ],
    answer: 1,
    section: 'inverted',
  },
  {
    id: 'stuffed-page',
    prompt: 'A page repeats the word “refund” 50 times. How does BM25 treat it, compared with a page of the same length that says it five times?',
    options: [
      { text: 'It scores only a little higher', why: 'Repeats add less and less. After a handful, the score for a word is close to its ceiling.' },
      { text: 'It scores ten times higher', why: 'That would be simple counting. BM25 bends the curve so that repetition cannot win.' },
      { text: 'It scores lower, as a penalty', why: 'There is no penalty for repeats, only for passages longer than average.' },
    ],
    answer: 0,
    section: 'bm25',
  },
  {
    id: 'rrf-wins',
    prompt: 'Passage A is first in keyword search and missing from vector search. Passage B is third in both. Which one wins with rank fusion at k = 60?',
    options: [
      { text: 'A, because first place outweighs third', why: 'At k = 60, first place is worth 1/61 and third place 1/63. They are nearly equal.' },
      { text: 'They tie, because fusion ignores the scores', why: 'It ignores scores but uses positions, and those differ.' },
      { text: 'B, because it appears in both lists', why: '2/63 is about 0.032, nearly twice 1/61. Agreement between the two methods counts for more than one top place.' },
    ],
    answer: 2,
    section: 'hybrid',
  },
  {
    id: 'rerank-everything',
    prompt: 'A reranker is more accurate than vector search. Why not run it over all one million chunks?',
    options: [
      { text: 'It has to read each passage together with the question, so nothing can be prepared in advance', why: 'At 1.5 ms per pair, a million pairs take 25 minutes. It is only affordable for a short list.' },
      { text: 'It cannot compare more than a few hundred passages', why: 'It scores each pair separately, so there is no such limit. Time is the limit.' },
      { text: 'Its accuracy falls as the collection grows', why: 'Each pair is scored without knowledge of the others, so the size of the collection does not matter.' },
    ],
    answer: 0,
    section: 'rerank',
  },
  {
    id: 'never-candidate',
    prompt: 'The right passage is missing from the 100 candidates for a third of your test questions. Which change can help?',
    options: [
      { text: 'A better reranker', why: 'It can only sort what it receives. The passage is already gone.' },
      { text: 'Keeping 20 passages instead of 10 after reranking', why: 'The passage never reached that stage either.' },
      { text: 'Adding context to chunks, or a second kind of search', why: 'Both change what the first stage finds, and that is where the passage gets lost.' },
    ],
    answer: 2,
    section: 'funnel',
  },
  {
    id: 'follow-up',
    prompt: 'In a chat, the first question gets a good answer. “What about for students?” then returns nonsense. What is the likely cause?',
    options: [
      { text: 'The model forgot the conversation', why: 'It can still see the conversation. The passages it was given are what went wrong.' },
      { text: 'The follow-up was sent to search as it was typed', why: '“What about for students?” does not say what it is about. Rewrite it as a complete question before searching.' },
      { text: 'The index holds nothing about students', why: 'Possible, but then a complete question would fail as well. Check the simpler cause first.' },
    ],
    answer: 1,
    section: 'rewrite',
  },
]
