import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'where-key',
    prompt: 'A tool needs your payment API key. Where should the key be?',
    options: [
      {
        text: 'In the system prompt, so the model can pass it on',
        why: 'Anything in the prompt can end up in an answer or in a tool request, and an attacker can ask for it.',
      },
      {
        text: 'In your code, which adds it when it makes the call',
        why: 'The model asks for refund_order and never needs to know how the call is authenticated.',
      },
      {
        text: 'In the tool description',
        why: 'The description is part of the prompt too, so it has the same problem.',
      },
    ],
    answer: 1,
    section: 'contract',
  },
  {
    id: 'wrong-tool',
    prompt:
      'The model keeps calling search_users when it needs search_orders. What do you try first?',
    options: [
      {
        text: 'Rewrite both descriptions to say when to use each',
        why: 'Names and descriptions are all the model has to choose by. This is the cheapest fix, and often enough.',
      },
      {
        text: 'Lower the temperature',
        why: 'It would make the same wrong choice more consistently.',
      },
      {
        text: 'Fine-tune a model on your tools',
        why: 'That is weeks of work for something a better sentence may solve.',
      },
    ],
    answer: 0,
    section: 'definition',
  },
  {
    id: 'timeout',
    prompt: 'A tool times out. What goes back to the model?',
    options: [
      {
        text: 'Nothing. Your code throws and the run ends',
        why: 'The model could have retried or taken another route. APIs also reject a conversation where a tool request has no result.',
      },
      {
        text: 'An empty result',
        why: 'The model may read that as “no orders found” and tell the customer so.',
      },
      {
        text: 'An error result that says what happened and what to try',
        why: 'For example, “Timed out after 10 s. Try a shorter date range.” Now the model can act on it.',
      },
    ],
    answer: 2,
    section: 'errors',
  },
  {
    id: 'three-calls',
    prompt:
      'One reply contains three tool requests. One of them fails. How many results do you send back?',
    options: [
      {
        text: 'Two, leaving out the failure',
        why: 'Every request needs an answer with its id. A missing one is an error in most APIs.',
      },
      {
        text: 'Three, with the failed one marked as an error',
        why: 'They go back together. The model uses the two good ones and decides what to do about the third.',
      },
      {
        text: 'One, with everything joined together',
        why: 'Then the ids no longer match, and the model cannot tell which result belongs to which request.',
      },
    ],
    answer: 1,
    section: 'parallel',
  },
  {
    id: 'api-wrapper',
    prompt: 'Your REST API has 80 endpoints. How do you turn it into tools?',
    options: [
      {
        text: 'Generate one tool per endpoint',
        why: 'It is easy, but the model has to pick from 80 similar tools and chain several of them for one task.',
      },
      {
        text: 'Offer one tool called call_api with a URL',
        why: 'That moves all the difficulty into the prompt and gives the model access to everything.',
      },
      {
        text: 'Write a few tools for the tasks people actually have',
        why: 'For example, schedule_event can check calendars and book in one call. Fewer choices and fewer steps mean fewer mistakes.',
      },
    ],
    answer: 2,
    section: 'many',
  },
]
