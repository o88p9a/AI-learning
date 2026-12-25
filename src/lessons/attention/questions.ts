import type { QuizQuestion } from '../../components/Quiz'
import { LESSON_ID, SECTIONS, type SectionId } from './sections'

const review = (id: SectionId) => ({
  href: `#/${LESSON_ID}/${id}`,
  title: SECTIONS.find((section) => section.id === id)?.title ?? id,
})

export const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'prefix-reuse',
    prompt:
      'Two prompts are identical except for their final token. In a causal model, how much of the first prompt’s KV cache can the second one reuse?',
    options: [
      {
        text: 'None, because every token attends to every other token',
        why: 'That would be true without the mask. A causal model never lets a position see what comes after it.',
      },
      {
        text: 'Everything except the final position',
        why: 'Earlier positions never saw the final token, so their keys and values are the same in both prompts. Prompt caching relies on this.',
      },
      {
        text: 'Only the first layer’s entries',
        why: 'Deeper layers are safe too. Their inputs are outputs of earlier positions, which are also unchanged.',
      },
    ],
    answer: 1,
    review: review('mask'),
  },
  {
    id: 'double-scores',
    prompt: 'You double every score in a row before softmax. What happens to the weights?',
    options: [
      {
        text: 'They stay the same, because softmax normalises',
        why: 'Softmax ignores adding a constant to every score, not multiplying by one.',
      },
      {
        text: 'They all double',
        why: 'They still have to sum to 1, so they cannot all double.',
      },
      {
        text: 'The largest weight takes a bigger share',
        why: 'Ratios between weights are exponentials of score differences. Doubling the differences squares the ratios, so the leader pulls ahead.',
      },
    ],
    answer: 2,
    review: review('softmax'),
  },
  {
    id: 'width-scaling',
    prompt:
      'Query and key entries are independent with variance 1. You widen a head from 64 to 1,024 numbers and forget to scale. How does the typical size of a dot product change?',
    options: [
      {
        text: 'It grows about 4 times',
        why: 'The sum has 16 times as many terms, so its variance grows 16 times and its standard deviation grows by √16 = 4. Dividing by √d cancels exactly this.',
      },
      {
        text: 'It grows about 16 times',
        why: 'The variance grows 16 times. Typical size follows the standard deviation, which is its square root.',
      },
      {
        text: 'It stays the same, because positive and negative terms cancel',
        why: 'They cancel on average, so the mean stays at 0. The spread around that mean still grows.',
      },
    ],
    answer: 0,
    review: review('scaling'),
  },
  {
    id: 'word-order',
    prompt:
      'In the toy model, “The” and “the” produce identical keys although they sit in different places. What does a real model add to tell positions apart?',
    options: [
      {
        text: 'A separate key matrix for each position',
        why: 'The matrices are shared by all positions. That sharing is what lets one model handle any length.',
      },
      {
        text: 'The causal mask, which encodes the order',
        why: 'The mask only says which tokens are visible. Among those, it says nothing about which came first or how far away each is.',
      },
      {
        text: 'Position information, for example by rotating queries and keys',
        why: 'Content alone gives the same dot product wherever a token sits. Rotary embeddings turn each query and key by an angle set by its position, so the score also depends on distance.',
      },
    ],
    answer: 2,
    review: review('position'),
  },
  {
    id: 'zero-value',
    prompt:
      'A token receives 90% of the attention weight in one head, but its value vector there is almost zero. What does it contribute to that head’s output?',
    options: [
      {
        text: 'About 90% of the output, because weight measures influence',
        why: 'Weight is only one of the two factors. It says how much of the value to take, not what the value holds.',
      },
      {
        text: 'Almost nothing',
        why: 'The output adds up weight times value, so 90% of nearly nothing is nearly nothing. This is why an attention map alone does not explain a prediction.',
      },
      {
        text: 'Its key vector, since the value is missing',
        why: 'Keys are used only for scoring. They never reach the output.',
      },
    ],
    answer: 1,
    review: review('mix'),
  },
  {
    id: 'grouped-heads',
    prompt:
      'A model has 32 query heads and switches from 32 key/value heads to 8 shared ones (grouped-query attention). What changes?',
    options: [
      {
        text: 'The KV cache shrinks to a quarter, and there are still 32 attention patterns',
        why: 'The cache stores only keys and values, so it follows the 8 KV heads. Each of the 32 query heads still computes its own scores against the group’s shared keys.',
      },
      {
        text: 'The KV cache stays the same size, but there are only 8 attention patterns',
        why: 'It is the other way round. Queries make the patterns, and queries are never cached.',
      },
      {
        text: 'Both shrink to a quarter',
        why: 'The cache does. The patterns do not, because each query head still asks its own question.',
      },
    ],
    answer: 0,
    review: review('cache'),
  },
  {
    id: 'decode-work',
    prompt:
      'With 8,000 tokens in the KV cache, the model processes one more token. What does each attention head compute?',
    options: [
      {
        text: 'A full 8,001 by 8,001 table of scores',
        why: 'That is the uncached cost. The earlier rows were computed before and cannot have changed.',
      },
      {
        text: 'One score, between the new token and the one before it',
        why: 'The new token can attend to the whole context, so it needs a score for every position.',
      },
      {
        text: 'One new row: 8,001 scores for a single query',
        why: 'The new query is compared with 8,000 cached keys and its own. Each step is linear in context length, and has to read the whole cache from memory.',
      },
    ],
    answer: 2,
    review: review('cache'),
  },
]
