import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'zero-correct',
    prompt: 'A bot sometimes states a wrong opening time. You set the temperature to 0. What is the most you can expect?',
    options: [
      { text: 'It always gives the right time', why: 'It gives the most likely answer, which may be the wrong one.' },
      { text: 'Its answer varies less, right or wrong', why: 'Temperature changes consistency. To fix the fact, put the opening times in the prompt.' },
      { text: 'It says it does not know when unsure', why: 'Uncertainty is not reported by picking the top token. It is hidden.' },
    ],
    answer: 1,
    section: 'temperature',
  },
  {
    id: 'adaptive',
    prompt: 'The model is 96% sure of the next token. How many tokens does top-p = 0.9 keep, and how many does top-k = 40?',
    options: [
      { text: 'Top-p keeps 1, top-k keeps 40', why: 'The first token alone covers 90%. Top-k counts, whatever the probabilities.' },
      { text: 'Both keep 40', why: 'Top-p stops as soon as the total is reached.' },
      { text: 'Top-p keeps 90% of all tokens', why: 'It is 90% of the probability, not of the vocabulary.' },
    ],
    answer: 0,
    section: 'cutoffs',
  },
  {
    id: 'cut-json',
    prompt: 'Your JSON parser fails on 2% of replies, always long ones. What do you check first?',
    options: [
      { text: 'Whether the temperature is too high', why: 'That would break short replies as well.' },
      { text: 'Whether the model supports JSON', why: 'It works for the other 98%.' },
      { text: 'Whether the stop reason is the token limit', why: 'Failing only on long replies points to a cut-off. Raise the limit, and never parse a truncated reply.' },
    ],
    answer: 2,
    section: 'stopping',
  },
  {
    id: 'slow-label',
    prompt: 'A reasoning model tags support tickets. It is accurate, but takes 25 seconds per ticket. What is the best first change?',
    options: [
      { text: 'Lower the thinking effort and compare accuracy on a test set', why: 'Tagging rarely needs long reasoning. Measure whether the cheaper setting is good enough.' },
      { text: 'Lower the maximum output tokens to 50', why: 'Thinking counts towards the limit, so you may get no answer at all.' },
      { text: 'Shorten the list of tags', why: 'That changes the product, and hardly changes the thinking time.' },
    ],
    answer: 0,
    section: 'thinking',
  },
  {
    id: 'exact-test',
    prompt: 'A test compares a model’s reply with a stored text, at temperature 0. It fails now and then. What do you do?',
    options: [
      { text: 'Report a bug to the provider', why: 'Small variations at temperature 0 are normal on shared servers.' },
      { text: 'Check the parts that matter, such as the extracted fields', why: 'Test the meaning instead of the wording, and measure the pass rate over several runs.' },
      { text: 'Retry until it matches', why: 'That hides real regressions and still tests the wrong thing.' },
    ],
    answer: 1,
    section: 'repeatable',
  },
]
