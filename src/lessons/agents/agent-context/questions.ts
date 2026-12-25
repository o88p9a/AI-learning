import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'forgot-rule',
    prompt:
      'An agent follows your rule for 60 turns, then breaks it right after the history was summarised. What probably happened?',
    options: [
      {
        text: 'The model was updated during the run',
        why: 'Possible, but there is a simpler cause. The change came exactly with the summary.',
      },
      {
        text: 'The summary did not include the rule',
        why: 'After compaction, the summary is all the model has of the past. Keep lasting rules in the system prompt or in a file that is always loaded.',
      },
      {
        text: 'The model got tired of the rule',
        why: 'A model has no state between calls. It behaves according to what is in the window.',
      },
    ],
    answer: 1,
    section: 'full',
  },
  {
    id: 'cache-miss',
    prompt:
      'Your cache hit rate is close to zero. The system prompt starts with “Session started at 14:03:27”. What do you do?',
    options: [
      {
        text: 'Pay for a longer cache lifetime',
        why: 'The cached text would live longer, but the next request still starts with different text.',
      },
      {
        text: 'Make the system prompt shorter',
        why: 'A shorter prompt that changes every time still cannot be reused.',
      },
      {
        text: 'Move the time into the newest message',
        why: 'A cache only matches from the first token onwards. One changed second at the top makes everything after it new.',
      },
    ],
    answer: 2,
    section: 'cache',
  },
  {
    id: 'million',
    prompt: 'A new model has a window five times as large. Can you stop managing context?',
    options: [
      {
        text: 'Yes, everything fits now',
        why: 'Fitting is not the same as being used well. Models find facts less reliably as the window fills, and you pay for all of it.',
      },
      {
        text: 'No, because cost, speed and accuracy still get worse as it fills',
        why: 'A larger window gives you more time before you must act. A smaller, relevant one still gives better results.',
      },
      {
        text: 'Yes, if you use caching',
        why: 'Caching lowers the price. It does not help the model find what matters.',
      },
    ],
    answer: 1,
    section: 'window',
  },
  {
    id: 'first-fix',
    prompt:
      'The window is 85% full, mostly with files read long ago. What is the mildest fix that works?',
    options: [
      {
        text: 'Clear those old results and keep a note of which files were read',
        why: 'It frees the most space for the least loss. The agent can open a file again if it needs to.',
      },
      {
        text: 'Summarise the whole conversation',
        why: 'That works too, but it also throws away reasoning and decisions that are still useful.',
      },
      {
        text: 'Start a new session',
        why: 'You would lose everything, including what the agent has worked out so far.',
      },
    ],
    answer: 0,
    section: 'full',
  },
  {
    id: 'poisoned-memory',
    prompt:
      'An agent reads web pages and may write to its own long-term memory. What is the particular risk?',
    options: [
      {
        text: 'The memory file becomes too large to store',
        why: 'Storage is cheap. Large memory is a problem for the window, not for the disk.',
      },
      {
        text: 'A page can plant an instruction that every later session reads',
        why: 'A trick that would have ended with the session becomes permanent. Record where a note came from, and review notes that change behaviour.',
      },
      {
        text: 'There is none, because the model checks what it writes',
        why: 'If the page fooled the model once, the same model will happily write it down.',
      },
    ],
    answer: 1,
    section: 'memory',
  },
]
