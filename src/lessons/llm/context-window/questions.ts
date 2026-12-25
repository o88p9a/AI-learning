import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'room',
    prompt: 'A model has a 200,000-token window. You send 195,000 tokens and allow 10,000 for the reply. What is the risk?',
    options: [
      { text: 'None, because the window only limits the input', why: 'The reply shares the same window.' },
      { text: 'The request is rejected or the reply is cut off', why: '195,000 + 10,000 is more than 200,000. Which of the two happens depends on the API.' },
      { text: 'The model forgets the first 5,000 tokens', why: 'APIs do not silently slide the window. Some chat apps do that in their own code.' },
    ],
    answer: 1,
    section: 'window',
  },
  {
    id: 'growing-cost',
    prompt: 'A chat has 20 turns of about equal length. Without caching, how does the input cost of turn 20 compare with turn 1?',
    options: [
      { text: 'About the same, since each question is short', why: 'The question is short, but the 19 earlier turns are sent with it.' },
      { text: 'Lower, because the model already knows the topic', why: 'It knows nothing from earlier requests.' },
      { text: 'Many times higher, because the history is sent again', why: 'Turn 20 contains everything before it.' },
    ],
    answer: 2,
    section: 'stateless',
  },
  {
    id: 'lost-number',
    prompt: 'A support bot asks for the order number again after a long chat. What is the most reliable fix?',
    options: [
      { text: 'Save the number when it is first mentioned, and add it to every prompt', why: 'It no longer depends on what was dropped or summarised.' },
      { text: 'Tell the model “never forget the order number”', why: 'An instruction cannot bring back text that is no longer sent.' },
      { text: 'Lower the temperature', why: 'That changes randomness, not what is in the window.' },
    ],
    answer: 0,
    section: 'full',
  },
  {
    id: 'big-window',
    prompt: 'Your model now has a 1-million-token window. A colleague suggests sending the whole wiki with every question. What is the best objection?',
    options: [
      { text: 'The model would learn the wiki and leak it to others', why: 'Text in the window does not change the weights.' },
      { text: 'Outdated and similar pages make wrong answers more likely, at a high price per question', why: 'It fits, but accuracy drops with length and lookalikes, and you pay for all of it.' },
      { text: 'A window that large only works for code', why: 'The window holds any kind of tokens.' },
    ],
    answer: 1,
    section: 'focus',
  },
  {
    id: 'cache-order',
    prompt: 'Your system prompt begins with “Hello Ada, today is Friday”, followed by 5,000 tokens of fixed rules. How do you make caching work?',
    options: [
      { text: 'Move the greeting after the rules', why: 'Then the first 5,000 tokens are identical for all users and all days.' },
      { text: 'Shorten the rules', why: 'Cheaper, but still nothing is reused, because the first tokens differ.' },
      { text: 'Send the rules twice', why: 'The start would still be different for each user.' },
    ],
    answer: 0,
    section: 'caching',
  },
]
