import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'who-decides',
    prompt:
      'A program always runs the same four steps. Two of them call a model, and one calls an API. Is it an agent?',
    options: [
      {
        text: 'Yes, because it uses a model and a tool',
        why: 'Workflows use both too. The question is who picks the next step.',
      },
      {
        text: 'No, it is a workflow',
        why: 'Your code fixed the order. In an agent, the model decides after each result what to do next.',
      },
      {
        text: 'Only if one of the steps can fail',
        why: 'Failure does not change who is in control. Workflows handle failures in code.',
      },
    ],
    answer: 1,
    section: 'spectrum',
  },
  {
    id: 'who-runs',
    prompt: 'The model replies with refund({ order_id: "1042" }). What has happened to the money?',
    options: [
      {
        text: 'Nothing yet',
        why: 'The model only wrote a request. Your code can run it, refuse it or ask a person first, and that is where control lives.',
      },
      {
        text: 'It was refunded when the model wrote the call',
        why: 'The model produces text. It has no access to your payment system.',
      },
      {
        text: 'It was refunded, unless the call had a typo',
        why: 'A valid call is still only a request until your code acts on it.',
      },
    ],
    answer: 0,
    section: 'run',
  },
  {
    id: 'late-turns',
    prompt: 'Why does turn 30 of a run usually cost more than turn 2?',
    options: [
      {
        text: 'Models charge more for long sessions',
        why: 'The price per token usually stays the same. The number of tokens changes.',
      },
      {
        text: 'Later steps are harder',
        why: 'They may be, but even an easy step has the same extra cost.',
      },
      {
        text: 'The whole conversation is sent again each turn',
        why: 'The model remembers nothing between calls, so turn 30 carries the 29 turns before it. Caching makes this cheaper, as a later lesson shows.',
      },
    ],
    answer: 2,
    section: 'run',
  },
  {
    id: 'limit-reached',
    prompt: 'A run hits its limit of 20 turns. What should your code return?',
    options: [
      {
        text: 'The last thing the model wrote',
        why: 'That is a thought from the middle of the work, and it can read like a finished answer.',
      },
      {
        text: 'A clear “not finished” status, with the work so far',
        why: 'The caller can then retry, raise the limit or ask a person. An unfinished run must never look like a finished one.',
      },
      {
        text: 'Nothing, and start again from the beginning',
        why: 'A fresh start repeats the cost, and often the same path.',
      },
    ],
    answer: 1,
    section: 'stop',
  },
  {
    id: 'pick-pattern',
    prompt:
      'Every support email needs a category, and each category has its own instructions. What do you build first?',
    options: [
      {
        text: 'A router',
        why: 'The kinds are known and need different handling, which is exactly what routing is for. No loop is needed.',
      },
      {
        text: 'An agent with one tool per category',
        why: 'It might work, but it adds cost and uncertainty to a decision that takes one call.',
      },
      {
        text: 'A lead with worker agents',
        why: 'That fits when the parts of the work are unknown in advance. Here they are a fixed list.',
      },
    ],
    answer: 0,
    section: 'patterns',
  },
  {
    id: 'worth-it',
    prompt: 'Which of these is the best fit for an agent?',
    options: [
      {
        text: 'Turning 10,000 invoices into rows with the same fields',
        why: 'The steps never change. One model call per invoice, checked by code, is cheaper.',
      },
      {
        text: 'Finding out why a test fails and fixing it',
        why: 'Nobody knows the steps in advance, the test proves the result, and a bad change can be reverted.',
      },
      {
        text: 'Approving bank transfers without supervision',
        why: 'A mistake cannot be undone, and an attacker has every reason to cause one.',
      },
    ],
    answer: 1,
    section: 'when',
  },
]
