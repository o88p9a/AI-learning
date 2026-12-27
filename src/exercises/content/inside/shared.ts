import { CASES } from './cases/shared'
import type { Inside } from './types'

export const nextToken: Inside = {
  text: 'A model writes one token at a time. The first token is slow, because the whole prompt has to be read. The ones after it reuse that work.',
  title: 'From prompt to answer',
  example: CASES.nextToken,
  steps: [
    ['Split into tokens', 'Text becomes numbered pieces of about four characters. “Refunds” might be “Ref” and “unds”. You pay per piece.'],
    [
      'Read the prompt',
      'All prompt tokens go through every layer at once. This decides how long you wait for the first word.',
      {
        text: 'Reading is limited by compute. Its result is kept, so that it is done only once per request.',
        title: 'Reading a prompt',
        example: CASES.readPrompt,
        steps: [
          ['Embed', 'Each token number is replaced by a list of numbers that stands for its meaning.'],
          ['Attend', 'In each layer, every token looks back at the earlier ones and takes in what matters to it.'],
          ['Keep keys and values', 'What each token offers to later ones is stored. This is the KV cache, and prompt caching means keeping it between requests.'],
          ['Score the next token', 'The last position gives a score to every token in the vocabulary.'],
        ],
      },
    ],
    ['Pick a token', 'Scores become probabilities, and one token is drawn. A low temperature favours the likeliest.'],
    ['Send it', 'With streaming, the token goes to the reader right away. It is also added to the prompt for the next round.'],
  ],
  loop: { from: 3, to: 2, label: 'Repeat until the answer is complete' },
}

export const promptCache: Inside = {
  text: 'The provider keeps the work done on the start of your prompt. A later request that starts with exactly the same tokens continues from there.',
  title: 'When a prompt is found in the cache',
  example: CASES.promptCache,
  steps: [
    ['Stable text first', 'Instructions and tool descriptions go at the top. They are the same in every request.'],
    ['Changing text last', 'History, then the new question. A date or a user name near the top would spoil the match for everything after it.'],
    ['Compare from token one', 'The match ends at the first difference. The part before it is read from the cache for about a tenth of the price.'],
    ['Store the new part', 'What was new is saved for a few minutes, in case another request continues from it. Some providers charge a little extra for that.'],
  ],
}

export const similarAnswers: Inside = {
  text: 'The cache compares questions by meaning, so it can answer without calling the model. The risk is in the word “similar”.',
  title: 'How a similar-answer cache decides',
  example: CASES.similarAnswers,
  steps: [
    ['Embed the question', 'A small model turns it into a list of numbers. Questions with close meanings get close lists.'],
    ['Find the nearest', 'It looks for the most similar earlier question.'],
    [
      'Compare with a threshold',
      'Above it, the old answer is used. Below it, the model is called.',
      {
        text: 'No threshold is safe, because similar wording can ask for opposite things.',
        title: 'Three pairs with a threshold of 0.92',
        example: CASES.threshold,
        steps: [
          ['0.97: a good match', '“Reset my password” and “How do I reset my password?” The stored answer is right.'],
          ['0.96: a bad match', '“Cancel my plan” and “Cancel my order”. One word apart, and the stored answer closes an account.'],
          ['0.85: a missed match', '“I can’t log in, forgot my password”. The stored answer would have fitted, but the model is called.'],
        ],
      },
    ],
    ['Return the old answer', 'It comes back in milliseconds, whoever asked first and whatever has changed since.'],
  ],
}

export const queue: Inside = {
  text: 'A queue separates taking work in from doing it. Each side runs at its own speed, and a crash on one side doesn’t lose work on the other.',
  title: 'The life of a message',
  example: CASES.queue,
  steps: [
    ['Send', 'The sender stores a message and moves on. From here it is safe.'],
    ['Lease', 'A worker takes the message. It becomes invisible to the others for a few minutes, but isn’t deleted.'],
    ['Work', 'The worker does the job. If it needs longer, it extends the lease.'],
    [
      'Acknowledge',
      'When done, the worker deletes the message. If it crashed, the lease runs out and another worker gets it.',
      {
        text: 'This is why a job can run twice, even when nothing looks broken.',
        title: 'How one job runs twice',
        example: CASES.twice,
        steps: [
          ['Worker A finishes', 'The invoice is posted.'],
          ['Worker A dies', 'It stops just before it can acknowledge.'],
          ['The lease ends', 'To the queue, this looks the same as a job that was never done.'],
          ['Worker B starts over', 'It posts the same invoice. Only a key that recognises the repeat prevents a second payment.'],
        ],
      },
    ],
  ],
}

export const evals: Inside = {
  text: 'An eval is a test for behaviour that varies. You can’t compare text exactly, so you score many examples and watch the total.',
  title: 'From a real problem to a release gate',
  example: CASES.evals,
  steps: [
    ['Collect cases', 'Take real requests from the traces, above all the ones that went wrong.'],
    [
      'Decide how to score',
      'Use the strictest check that fits the question.',
      {
        text: 'Cheap checks first. Use a model as judge only where code can’t decide.',
        title: 'Ways to score an answer',
        example: CASES.score,
        steps: [
          ['Code', 'Is it valid JSON? Did the right document come back? Do the tests pass? Fast, free and always the same.'],
          ['A model with a rubric', 'Does the answer mention the 30-day limit? Ask narrow yes or no questions. Check the judge against people now and then.'],
          ['People', 'Slow and costly. Use them to label the first set and to settle disagreements.'],
        ],
      },
    ],
    ['Run on every change', 'A new prompt, model or tool description runs against the same cases as the old one.'],
    ['Compare and decide', 'Look at which cases flipped, not only at the average. A higher score can hide one group that got worse.'],
  ],
  loop: { from: 3, to: 0, label: 'Each new failure becomes a case' },
}
