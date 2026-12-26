import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'swapped-prices',
    prompt: 'The assistant often gives the price of the wrong product. The price list is a table in a PDF. What do you check first?',
    options: [
      { text: 'The extracted text of that page', why: 'If rows and columns were lost, no chunk holds a correct pair of product and price. Nothing after extraction can repair that.' },
      { text: 'The chunk size', why: 'It may matter, but if the pairs were lost during extraction, every chunk size contains the same scrambled text.' },
      { text: 'The embedding model', why: 'It only decides which chunks are found. The wrong price would still be in them.' },
    ],
    answer: 0,
    section: 'extract',
  },
  {
    id: 'large-chunks',
    prompt: 'You go from 300-token chunks to 1,500-token chunks. What usually gets worse?',
    options: [
      { text: 'Answers are cut in half more often', why: 'That is the problem with small chunks. Large ones hold complete answers more often.' },
      { text: 'Each chunk covers several topics, so its vector matches none of them well', why: 'One vector has to stand for everything in the chunk. The model also has to read much more text that is not about the question.' },
      { text: 'The index takes more memory', why: 'It takes less, because there are fewer vectors.' },
    ],
    answer: 1,
    section: 'split',
  },
  {
    id: 'pronoun-chunk',
    prompt: 'A chunk reads: “It must be renewed every two years.” Users who ask about certificate renewal never get it. What is the most direct fix?',
    options: [
      { text: 'Return more chunks per question', why: 'It might appear at position 60, but it still says nothing about certificates.' },
      { text: 'Use an embedding with more dimensions', why: 'More numbers cannot describe information that is not in the text.' },
      { text: 'Add the title and section heading to each chunk before indexing', why: 'Then the chunk says what “it” is. Both keyword and vector search have something to match, and the model understands it too.' },
    ],
    answer: 2,
    section: 'context',
  },
  {
    id: 'mixed-models',
    prompt: 'New documents are embedded with model B. Older ones still have vectors from model A, also 1,024 numbers long. What happens?',
    options: [
      { text: 'Search runs without errors, but the ranking is meaningless across the two', why: 'Each model has its own arrangement of meaning. The lengths match, so nothing fails, which makes this hard to notice.' },
      { text: 'The database rejects the new vectors', why: 'It only checks the length, and that is the same.' },
      { text: 'Nothing, because similar text gets similar vectors', why: 'That holds within one model. Two models place the same text in unrelated positions.' },
    ],
    answer: 0,
    section: 'embed',
  },
  {
    id: 'deleted-policy',
    prompt: 'A policy was deleted from the wiki a month ago, but the assistant still cites it. The nightly job embeds every page it finds in the wiki. What is missing?',
    options: [
      { text: 'A more frequent job', why: 'Running it hourly changes nothing. The job never looks at what has disappeared.' },
      { text: 'A step that removes chunks whose source is gone', why: 'The job only sees pages that exist. Compare the index with the wiki and delete what is no longer there.' },
      { text: 'A content hash per chunk', why: 'Hashes save embedding calls for unchanged text. They do not reveal deleted pages on their own.' },
    ],
    answer: 1,
    section: 'sync',
  },
]
