import { CASES } from './cases/invoicePipeline'
import { queue } from './shared'
import type { Inside } from './types'

export const insideInvoicePipeline: Record<string, Inside> = {
  upload: {
    text: 'The upload answers before any reading is done. Its only promise is that the file won’t be lost.',
    title: 'Taking in one file',
    example: CASES.upload,
    steps: [
      ['Check the file', 'Is it a PDF or an image, and under the size limit? Refuse the rest at once, while the sender can still react.'],
      ['Store it', 'In object storage, under a new id. The original is kept, because auditors ask for it.'],
      ['Add it to the queue', 'Only the id goes on the queue, not the file.'],
      ['Answer 202', '“Accepted”, with a link to follow the status.'],
    ],
  },
  workers: {
    text: 'A worker spends nearly all its time waiting for the model. That is why one small server can run dozens of them.',
    title: 'One worker, one invoice',
    example: CASES.workers,
    steps: [
      ['Take a job', 'From the queue, with a lease of a few minutes.'],
      ['Read with the model', 'About 8 seconds of waiting.'],
      ['Check and post', 'Milliseconds in code, and about a second for the accounting system.'],
      [
        'Back off if told to',
        'On a 429, wait and try again, a little longer each time.',
        {
          text: 'If all workers wait for the same time, they all return together and hit the limit again. Randomness spreads them out.',
          title: 'Waiting after a 429',
          example: CASES.backoff,
          steps: [
            ['First failure', 'Wait a random time between 0 and 1 second.'],
            ['Second failure', 'Between 0 and 2 seconds, then 4, then 8.'],
            ['Use the header', 'If the provider sends retry-after, wait at least that long.'],
            ['Give up', 'After the last attempt, return the job to the queue instead of holding a worker.'],
          ],
        },
      ],
    ],
    loop: { from: 3, to: 0, label: 'Next invoice' },
  },
  model: {
    text: 'You ask for data in a fixed shape. The provider makes sure the shape is right, and you have to make sure the content is.',
    title: 'From a page to fields',
    example: CASES.model,
    steps: [
      ['Send the page', 'As an image plus any text in the PDF. The image keeps the layout, and the text keeps the digits exact.'],
      [
        'Give a schema',
        'vendorId, lines, taxCents, totalCents and so on, each with a type and a short description.',
        {
          text: 'While the model writes, tokens that would break the schema are ruled out.',
          title: 'How the shape is guaranteed',
          example: CASES.schema,
          steps: [
            ['Schema becomes a grammar', 'Your JSON schema is turned into rules for what may come next.'],
            ['Mask the tokens', 'After "totalCents": only digits are possible. Every other token gets a probability of zero.'],
            ['Pick from the rest', 'The model still chooses which digit. It can choose the wrong one.'],
            ['Allow “unknown”', 'Let fields be null. Without that way out, the model has to invent a value for a missing one.'],
          ],
        },
      ],
      ['Ask for evidence', 'For each value, the text it was read from. Your checks can then look it up on the page.'],
      ['Return the fields', 'Valid JSON, ready for the rule checks.'],
    ],
  },
  erp: {
    text: 'The accounting system is slow and older than you, and it can’t be changed. Protect it, and expect any answer.',
    title: 'What can come back from one call',
    example: CASES.erp,
    steps: [
      ['201 Created', 'Posted. Record it in the ledger.'],
      ['409 Already exists', 'An earlier attempt worked. Treat it as success.'],
      ['400 Invalid', 'Retrying won’t help. Send it to a person.'],
      ['Timeout', 'You don’t know. Send the same request with the same key, and never a new one.'],
    ],
  },
  queue,
  validator: {
    text: 'Each rule compares the model’s answer with something else: with itself, with your own data, or with common sense.',
    title: 'Three kinds of check',
    example: CASES.validator,
    steps: [
      ['Against itself', 'Lines plus tax equal the total. The due date is after the invoice date.'],
      ['Against your data', 'The vendor exists, the bank account matches the one on record, and the order number is open.'],
      ['Against history', 'This vendor usually bills around $400. An invoice for $40,000 needs a look.'],
      ['Collect all failures', 'Report every failed rule at once, so the reviewer sees the full picture.'],
    ],
  },
  review: {
    text: 'The screen decides how fast and how careful a reviewer is. Good ones point at the problem.',
    title: 'One minute of review',
    example: CASES.review,
    steps: [
      ['Open the next one', 'Oldest first, or closest to its due date.'],
      ['See the doubt', 'The failed check is at the top, and the matching spot on the page is highlighted.'],
      ['Fix or confirm', 'Correct a field. The rules run again right away.'],
      ['Learn from it', 'The correction is stored with the page. It becomes a test case, and an example for this vendor.'],
    ],
  },
  dlq: {
    text: 'Some jobs will never work, however often they are tried. This keeps them from blocking the others, and from vanishing.',
    title: 'The way out of the queue',
    example: CASES.dlq,
    steps: [
      ['Count the attempts', 'The queue tracks how often each message has been handed out.'],
      ['Move it aside', 'After 3 attempts it goes to the second queue, with the last error.'],
      ['Alert the owner', 'One message for a group of failures. A hundred separate alerts get ignored.'],
      ['Fix and send back', 'After the bug is fixed, return the whole batch to the main queue.'],
    ],
  },
  ledger: {
    text: 'A key that depends only on the invoice makes every repeat recognisable, by you and by the accounting system.',
    title: 'Posting safely',
    example: CASES.ledger,
    steps: [
      ['Compute the key', 'The SHA-256 of the file. The same file gives the same key on any server.'],
      ['Look it up', 'Found: stop, it is already done.'],
      ['Post with the key', 'The accounting system remembers it too, which covers a crash at the worst moment.'],
      ['Write it down', 'Only after the post has worked. The other way round, a crash would leave the invoice marked but not posted.'],
    ],
  },
  agent: {
    text: 'In an agent, the model chooses each step. That is worth paying for when the steps can’t be known in advance.',
    title: 'The same invoice as an agent',
    example: CASES.agent,
    steps: [
      ['Decide what to do', 'A model call to conclude that the page should be read.'],
      ['Read the page', 'The call you needed anyway.'],
      ['Decide again', 'The whole context is sent again, to conclude that the total should be checked.'],
      ['Check the total', 'With a model, for something one line of code does without mistakes.'],
    ],
    loop: { from: 3, to: 0, label: 'Until the model says it is done' },
  },
}
