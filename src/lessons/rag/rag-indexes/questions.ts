import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'small-table',
    prompt: 'Your knowledge base has 12,000 chunks and will not grow much. Which index do you choose?',
    options: [
      { text: 'HNSW, because it is the most accurate index', why: 'It is accurate for an approximate index, but exact search is always at least as accurate and is fast enough here.' },
      { text: 'None, compare every vector', why: 'About 12 million multiplications take a millisecond or two. You get perfect results and nothing to tune.' },
      { text: 'Product quantization, to save memory', why: '12,000 vectors take about 50 MB. There is nothing worth saving.' },
    ],
    answer: 1,
    section: 'exact',
  },
  {
    id: 'raise-ef',
    prompt: 'An HNSW index finds only 85% of the true top 10. What do you try first?',
    options: [
      { text: 'Raise ef_search', why: 'It widens the search on the bottom layer and takes effect on the next query. The other settings need a rebuild.' },
      { text: 'Raise M and rebuild', why: 'It can help, but it costs memory and a long build. Try the setting you can change instantly first.' },
      { text: 'Add more layers', why: 'You do not set the number of layers. It follows from the number of vectors and M.' },
    ],
    answer: 0,
    section: 'hnsw',
  },
  {
    id: 'border',
    prompt: 'With IVF and one probe, some questions miss obvious matches. What do those questions have in common?',
    options: [
      { text: 'They are longer than the others', why: 'Every question becomes one vector of the same size, whatever its length.' },
      { text: 'They fall into the largest group', why: 'A large group makes the search slower, but it does not hide anything in it.' },
      { text: 'They lie near the border between groups', why: 'The closest vectors can be just across the border, in a group that was never opened. More probes fix it.' },
    ],
    answer: 2,
    section: 'ivf',
  },
  {
    id: 'one-bit',
    prompt: 'You store one bit per number and search quality drops sharply. How do you win it back and keep most of the memory saving?',
    options: [
      { text: 'Fetch more candidates and compare them again with the original vectors', why: 'The small vectors only have to keep the right answers among the candidates. The originals can stay on disk.' },
      { text: 'Lower ef_search so that fewer wrong results appear', why: 'That searches less of the graph, so you lose more right results.' },
      { text: 'Double the number of bits', why: 'It helps a little, but a second pass over a few hundred originals gains far more for almost no memory.' },
    ],
    answer: 0,
    section: 'quantize',
  },
  {
    id: 'empty-results',
    prompt: 'The largest customer gets good results. A new customer with 0.1% of the vectors often gets none, although matching documents exist. Why?',
    options: [
      { text: 'Their documents were embedded with lower quality', why: 'The same model embeds everyone’s text. Size does not change the quality.' },
      { text: 'The index finds the 40 closest vectors overall, and the filter then removes them', why: 'At 0.1%, 40 results contain on average 0.04 of theirs. Filter first, keep searching, or give each customer a partition.' },
      { text: 'HNSW does not support small customers', why: 'It does. The order of searching and filtering is the problem.' },
    ],
    answer: 1,
    section: 'filter',
  },
]
