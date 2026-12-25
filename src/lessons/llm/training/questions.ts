import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'confident-wrong',
    prompt: 'Model A gave the correct next token 10%. Model B gave it 0.01%. How do their losses compare?',
    options: [
      { text: 'B’s loss is 1,000 times higher', why: 'The loss is a logarithm, so ratios of probability become differences in loss.' },
      { text: 'B’s loss is 4 times higher', why: '−ln(0.1) is 2.3 and −ln(0.0001) is 9.2.' },
      { text: 'They are equal, because both were wrong', why: 'The loss does not ask whether the token was the first choice, only how much probability it got.' },
    ],
    answer: 1,
    section: 'loss',
  },
  {
    id: 'loss-jumps',
    prompt: 'During training the loss jumps up and down instead of falling. What do you try first?',
    options: [
      { text: 'A lower learning rate', why: 'Corrections that overshoot are the classic cause of a jumping loss.' },
      { text: 'A larger model', why: 'With the same settings, a larger model would overshoot as well.' },
      { text: 'More instruction examples', why: 'More data does not fix steps that are too big.' },
    ],
    answer: 0,
    section: 'descent',
  },
  {
    id: 'where-facts',
    prompt: 'A model knows the boiling point of ethanol. In which stage did it most likely learn that?',
    options: [
      { text: 'Pretraining', why: 'Facts come from the trillions of tokens read there. Later stages mostly shape behaviour.' },
      { text: 'Instruction tuning', why: 'Those examples mainly teach how to answer. There are far too few to cover the world’s facts.' },
      { text: 'Preference tuning', why: 'Raters compare answers. They steer style and honesty, not chemistry.' },
    ],
    answer: 0,
    section: 'pretraining',
  },
  {
    id: 'sycophancy',
    prompt: 'After preference tuning, a model agrees with users even when they are wrong. What is a likely cause?',
    options: [
      { text: 'The knowledge cutoff is too old', why: 'It would then lack recent facts. It would not give up facts it has.' },
      { text: 'Raters tended to prefer agreeable answers', why: 'The model learns what gets chosen, including the raters’ weaknesses.' },
      { text: 'The temperature was too high in training', why: 'Randomness makes answers vary. It does not make them lean towards the user.' },
    ],
    answer: 1,
    section: 'preferences',
  },
  {
    id: 'checkable',
    prompt: 'For which task is reinforcement learning with automatic checks the best fit?',
    options: [
      { text: 'Writing a moving farewell speech', why: 'No program can say reliably whether it is moving.' },
      { text: 'Choosing a company strategy', why: 'The result shows after years, if at all.' },
      { text: 'Writing SQL that returns a known result', why: 'You can run the query and compare. Cheap, objective checks are what this stage needs.' },
    ],
    answer: 2,
    section: 'reasoning',
  },
]
