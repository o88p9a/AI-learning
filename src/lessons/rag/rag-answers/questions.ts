import type { LessonQuestion } from '../../../components/lesson/LessonPage'

export const QUESTIONS: readonly LessonQuestion[] = [
  {
    id: 'typical-answer',
    prompt: 'The sources never mention delivery times. The assistant answers “usually 3 to 5 days”. Which rule would most directly prevent this?',
    options: [
      { text: '“Be accurate and helpful”', why: 'The model already tries to be both. The rule does not say what to do when the answer is missing.' },
      { text: '“If the sources do not contain the answer, say so”', why: 'It names the situation and gives the model an acceptable way out, so it does not have to fill the gap.' },
      { text: '“Answer in one short sentence”', why: 'A short invented answer is still invented.' },
    ],
    answer: 1,
    section: 'prompt',
  },
  {
    id: 'forty-passages',
    prompt: 'You raise the number of passages from 10 to 40. Search finds the answer more often, yet more answers are wrong. What explains this?',
    options: [
      { text: 'Extra passages about the same topic mislead the model', why: 'Near misses look relevant and compete with the right passage. More text also makes every model less reliable.' },
      { text: 'The passages no longer fit in the context window', why: 'Forty passages of 400 tokens are 16,000 tokens, well within current windows.' },
      { text: 'The embeddings became less precise', why: 'The number of results you ask for does not change the vectors.' },
    ],
    answer: 0,
    section: 'budget',
  },
  {
    id: 'manual-steps',
    prompt: 'A question needs six passages from the same assembly manual. How should you order them in the prompt?',
    options: [
      { text: 'By score, best first', why: 'A good default elsewhere, but here it would shuffle the steps of the manual.' },
      { text: 'Best at both ends', why: 'It helps against overlooking the middle, but it scrambles steps that build on each other.' },
      { text: 'In the order of the manual', why: 'The steps refer to each other. Keep them in sequence, so “then turn it over” still makes sense.' },
    ],
    answer: 2,
    section: 'order',
  },
  {
    id: 'real-citation',
    prompt: 'Every citation in an answer points to a passage that really was in the prompt. What do you know now?',
    options: [
      { text: 'That the ids are valid, but not that the passages support the claims', why: 'A model can cite a real passage for something it does not say. That needs a second check, by a person or another model.' },
      { text: 'That the answer is correct', why: 'The cited passage may say something else, or may itself be out of date.' },
      { text: 'That nothing was made up', why: 'Invented details often sit right next to a valid citation.' },
    ],
    answer: 0,
    section: 'cite',
  },
  {
    id: 'raise-limit',
    prompt: 'You raise the minimum score for answering. What should you expect?',
    options: [
      { text: 'Fewer wrong answers and no downside', why: 'Some questions whose answer you do have score low as well, and they are now declined.' },
      { text: 'Fewer invented answers, and more declined questions that you could have answered', why: 'The two groups overlap, so moving the limit trades one mistake for the other.' },
      { text: 'Faster answers for all questions', why: 'Declined questions finish sooner. The others take as long as before.' },
    ],
    answer: 1,
    section: 'decline',
  },
  {
    id: 'injection-defence',
    prompt: 'Your assistant searches company files and incoming email. Which defence still works when the model is fooled?',
    options: [
      { text: 'A rule that sources never contain instructions', why: 'Worth having, but it depends on the model following it, and that is exactly what failed.' },
      { text: 'A second model that rates each email as safe or unsafe', why: 'It helps, but it can be fooled in the same way. In the EchoLeak case the filter was bypassed by ordinary wording.' },
      { text: 'Showing only links and images from an approved list', why: 'It is plain code. Even if the model writes a harmful link, no data leaves.' },
    ],
    answer: 2,
    section: 'inject',
  },
]
