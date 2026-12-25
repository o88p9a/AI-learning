import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'missing-fact',
    prompt: 'A bot gives wrong delivery times. The prompt says “Be accurate about delivery times!” What is missing?',
    options: [
      { text: 'Stronger wording, such as “NEVER be wrong”', why: 'The model is not careless. It has nothing to be accurate about.' },
      { text: 'The delivery times', why: 'It can only guess what it was never told. Add the table or look it up per order.' },
      { text: 'A lower temperature', why: 'Then it would repeat the same wrong guess.' },
    ],
    answer: 1,
    section: 'parts',
  },
  {
    id: 'biased-examples',
    prompt: 'You add five examples of support tickets. Four are labelled “urgent”. What do you expect?',
    options: [
      { text: 'Too many tickets are marked urgent', why: 'The model picks up the balance of labels as part of the pattern.' },
      { text: 'Better results on every ticket', why: 'Examples teach everything they have in common, including what you did not intend.' },
      { text: 'No effect, because five examples are too few', why: 'One or two can already shift the result, as the GPT-2 figure shows.' },
    ],
    answer: 0,
    section: 'examples',
  },
  {
    id: 'reason-first',
    prompt: 'You want a verdict and a reason as JSON, from a model without built-in thinking. Which order is better?',
    options: [
      { text: 'Verdict first, because the reader needs it first', why: 'Your code can show the fields in any order. For the model, the order changes the result.' },
      { text: 'It makes no difference', why: 'Text is written from left to right, and later tokens can use earlier ones, not the reverse.' },
      { text: 'Reason first', why: 'The verdict can then build on the reasoning. After a verdict, the reason only justifies it.' },
    ],
    answer: 2,
    section: 'steps',
  },
  {
    id: 'schema-limit',
    prompt: 'You enforce a schema with the field “country”. A document names no country. What will you get?',
    options: [
      { text: 'A parsing error', why: 'Enforced output always has the right shape.' },
      { text: 'Possibly an invented country in perfectly valid JSON', why: 'The field is required, so the model has to write something. Allow null, and say when to use it.' },
      { text: 'An empty reply', why: 'The model may only stop once the object is complete.' },
    ],
    answer: 1,
    section: 'structure',
  },
  {
    id: 'average',
    prompt: 'A new prompt raises the average pass rate from 88% to 91%. What do you do before releasing it?',
    options: [
      { text: 'Look at which cases got worse', why: 'An average can rise while an important case breaks.' },
      { text: 'Release it, since the average is up', why: 'Three points could hide a broken language, or be chance.' },
      { text: 'Change two more things to reach 95%', why: 'Then you no longer know which change did what.' },
    ],
    answer: 0,
    section: 'testing',
  },
]
