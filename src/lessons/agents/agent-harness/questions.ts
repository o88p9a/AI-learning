import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'same-model',
    prompt:
      'Two coding agents use exactly the same model, but one solves far more tasks. How is that possible?',
    options: [
      {
        text: 'It cannot be. The benchmark must be wrong',
        why: 'The model is only one half. What it sees, which tools it has and how mistakes come back all change the result.',
      },
      {
        text: 'Their harnesses differ',
        why: 'Better tools, context and checks let the same model do more. That is why the harness deserves its own tests.',
      },
      {
        text: 'One of them has a secret prompt that makes the model smarter',
        why: 'A prompt can help, but it is a small part of a harness and does not add abilities.',
      },
    ],
    answer: 1,
    section: 'parts',
  },
  {
    id: 'must-never',
    prompt: 'The agent must never edit files in /migrations. Where do you put that rule?',
    options: [
      {
        text: 'In the system prompt, in capital letters',
        why: 'Capital letters make it a louder hint, but still a hint.',
      },
      {
        text: 'In a permission rule or a hook that blocks the edit',
        why: 'Code enforces it every time. A line in the prompt helps as well, so that the model does not waste turns trying.',
      },
      {
        text: 'In the code review checklist',
        why: 'Useful as a last net, but by then the agent has built on the forbidden edit.',
      },
    ],
    answer: 1,
    section: 'hooks',
  },
  {
    id: 'crash',
    prompt:
      'The server restarts during turn 40. The conversation was saved after every turn. What do you do?',
    options: [
      {
        text: 'Load the saved conversation and continue with turn 41',
        why: 'You have to find out first whether the tool of turn 40 ran. It may have sent the email just before the crash.',
      },
      {
        text: 'Start again from the beginning',
        why: 'It costs 40 turns, and repeats any action that already happened.',
      },
      {
        text: 'Load it, find out whether the last action happened, then continue',
        why: 'The state tells you what was asked, not whether it finished. Tools that are safe to repeat make this easy.',
      },
    ],
    answer: 2,
    section: 'turn',
  },
  {
    id: 'self-review',
    prompt: 'An agent reviews its own work and always finds it excellent. What helps most?',
    options: [
      {
        text: 'Ask it to be more critical',
        why: 'This helps a little. It still judges with the same assumptions it worked with.',
      },
      {
        text: 'Let a separate agent try the real result against clear criteria',
        why: 'It does not share the builder’s reasoning, and using the app shows problems that reading the code does not.',
      },
      {
        text: 'Let it review the work three times',
        why: 'Three opinions from the same source mostly agree with each other.',
      },
    ],
    answer: 1,
    section: 'long',
  },
  {
    id: 'new-model',
    prompt: 'You switch to a stronger model. What do you do with the harness?',
    options: [
      {
        text: 'Leave it, since it works',
        why: 'Parts that made up for old weaknesses now cost time and money, and can even hold the new model back.',
      },
      {
        text: 'Remove everything except the loop',
        why: 'Some parts still matter, and after a big cut you cannot tell which one you miss.',
      },
      {
        text: 'Remove one part at a time and measure',
        why: 'Each part stands for something the model could not do. Test whether that is still true.',
      },
    ],
    answer: 2,
    section: 'prune',
  },
]
