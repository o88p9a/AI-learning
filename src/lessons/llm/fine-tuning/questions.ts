import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'price-list',
    prompt: 'A sales bot must know a price list that changes every Monday. What do you build?',
    options: [
      { text: 'Fine-tune it every Monday', why: 'Slow, expensive, and old prices would still come through at times.' },
      { text: 'Look up the price and add it to the prompt', why: 'Always current, exact, and you can show where it came from.' },
      { text: 'Use a model with a more recent cutoff', why: 'Your price list is not in any public training data.' },
    ],
    answer: 1,
    section: 'choose',
  },
  {
    id: 'first-step',
    prompt: 'A team wants to fine-tune because “the prompt does not work”. They have no test cases. What comes first?',
    options: [
      { text: 'Write test cases and measure the current prompt', why: 'Otherwise they cannot see what fails, or prove that training helped.' },
      { text: 'Collect 10,000 training examples', why: 'They would not know which behaviour the examples should fix.' },
      { text: 'Choose a LoRA rank', why: 'That is a detail for much later.' },
    ],
    answer: 0,
    section: 'ladder',
  },
  {
    id: 'rank',
    prompt: 'You double the LoRA rank from 16 to 32. What changes?',
    options: [
      { text: 'The original weights change twice as much', why: 'They are frozen at any rank.' },
      { text: 'The adapter doubles in size and can express more complex changes', why: 'Both thin matrices get twice as wide. With little data, that also makes overfitting easier.' },
      { text: 'The model needs twice the memory when it runs', why: 'The adapter is under 2% of the size of the matrix it corrects.' },
    ],
    answer: 1,
    section: 'lora',
  },
  {
    id: 'too-good',
    prompt: 'A fine-tuned classifier scores 99% in your test and 80% in production. What is a likely cause?',
    options: [
      { text: 'The production model runs at a higher temperature', why: 'Possible, but it rarely explains a gap of this size in a classifier.' },
      { text: 'The rank was too low', why: 'Then the test score would be poor as well.' },
      { text: 'Test rows are copies or near-copies of training rows', why: 'The test then measures memory. Remove duplicates, and split by customer or date.' },
    ],
    answer: 2,
    section: 'data',
  },
  {
    id: 'curves',
    prompt: 'Training loss keeps falling, but the loss on held-out examples has risen for two rounds. What do you do?',
    options: [
      { text: 'Go back to the copy from two rounds ago', why: 'That is where it did best on new examples. Everything since then is memorising.' },
      { text: 'Continue, because the training loss is still improving', why: 'Improvement on examples it has seen is not what you need.' },
      { text: 'Add the held-out examples to the training data', why: 'Then you lose the only honest measurement you have.' },
    ],
    answer: 0,
    section: 'overfitting',
  },
]
