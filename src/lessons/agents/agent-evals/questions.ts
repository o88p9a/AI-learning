import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'flight',
    prompt: 'You test an agent that books flights. What should the main grader check?',
    options: [
      {
        text: 'That the final message says the flight is booked',
        why: 'Agents sometimes report success after a failed call.',
      },
      {
        text: 'That it called search, then select, then pay',
        why: 'There may be other good routes. This fails an agent for finding one.',
      },
      {
        text: 'That the right booking exists in the system, and only that one',
        why: 'This is what the user wanted, however the agent got there.',
      },
    ],
    answer: 2,
    section: 'outcome',
  },
  {
    id: 'grader-kind',
    prompt:
      'You want to check that a support reply does not blame the customer. Which grader fits?',
    options: [
      {
        text: 'Code that searches for the word “fault”',
        why: '“It is not your fault” would fail, and “you should have read the manual” would pass.',
      },
      {
        text: 'A judge model with one clear question, compared with people first',
        why: 'Tone needs judgement. The comparison tells you whether you can trust the judge.',
      },
      {
        text: 'A person reads every reply',
        why: 'The best judgement, but it does not scale to every run of every change.',
      },
    ],
    answer: 1,
    section: 'graders',
  },
  {
    id: 'reliability',
    prompt:
      'An agent solves a task 90% of the time. Five customers have that task today. How likely is it that all five are served well?',
    options: [
      { text: '90%', why: 'That is the chance for one customer. All five have to work.' },
      {
        text: 'About 59%',
        why: '0.9 to the power of 5. A rate that sounds good can still mean a bad day.',
      },
      { text: 'Almost 100%', why: 'That is the chance that at least one of them is served well.' },
    ],
    answer: 1,
    section: 'repeat',
  },
  {
    id: 'zero',
    prompt: 'A new task fails in 20 of 20 trials with a strong model. What do you check first?',
    options: [
      {
        text: 'The task and its grader',
        why: 'A score of zero often means an unclear prompt or a check that no answer can pass. Try your own solution on it.',
      },
      { text: 'A bigger model', why: 'It cannot pass a broken test either.' },
      {
        text: 'The temperature',
        why: 'More or less randomness does not explain twenty failures in a row.',
      },
    ],
    answer: 0,
    section: 'suite',
  },
  {
    id: 'after-change',
    prompt:
      'You improve the prompt and the pass rate goes from 70% to 74%, with 20 tasks run once each. What now?',
    options: [
      {
        text: 'Ship it, since higher is better',
        why: 'Four points are less than one task here. The same prompt could differ that much from run to run.',
      },
      {
        text: 'Undo it, since the gain is too small',
        why: 'You cannot tell yet whether there is a gain.',
      },
      {
        text: 'Run more trials and read the transcripts that changed',
        why: 'More trials separate luck from progress, and the transcripts show why it changed.',
      },
    ],
    answer: 2,
    section: 'trace',
  },
]
