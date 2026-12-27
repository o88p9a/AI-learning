import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: a hotel group and an invoice from its laundry. */
export const CASES = cases({
  upload: {
    who: 'A hotel in Graz photographs an invoice',
    story: 'The laundry has left a bill for €418.20 at the reception.',
    steps: [
      ['A photo, 3 MB', 'That is fine. The receptionist’s first attempt was a video, and it was refused at once.'],
      ['Stored as inv_70231', 'The photo stays as it is, for the next ten years.'],
      ['One line in the queue', '“inv_70231”. Everything else is in the store.'],
      ['“Accepted”', 'After 0.3 seconds, the receptionist can photograph the next one.'],
    ],
  },
  workers: {
    who: 'Worker 4 gets the laundry invoice',
    story: '40 hotels send their invoices at the end of the month, and 30 workers share them.',
    steps: [
      ['inv_70231', 'It belongs to worker 4 for the next five minutes.'],
      ['8 seconds', 'The model reads the photo. Meanwhile, the worker does nothing but wait.'],
      ['The numbers are right', 'The checks take 4 milliseconds, and entering it into the accounts takes 1.1 seconds.'],
      ['The next one is refused', 'It is the last day of the month, and the provider says “too many requests”. The worker waits a little.'],
    ],
  },
  backoff: {
    who: '30 workers are told to slow down',
    story: 'It is 17:00 on 31 March, and all hotels are sending at once.',
    steps: [
      ['0.7 seconds', 'Worker 4 waits this long, worker 9 only 0.2. So they don’t all come back together.'],
      ['Then 1.6, then 2.9', 'Each time the limit is higher, and each time the number is random.'],
      ['“Come back in 12 seconds”', 'Now the provider says it exactly. The worker waits 12 seconds and a bit.'],
      ['Later, then', 'After the last attempt, it puts inv_70231 back in the queue. In the evening it goes through at once.'],
    ],
  },
  model: {
    who: 'What the model reads on the laundry invoice',
    story: 'A photo taken at an angle, with a coffee stain next to the total.',
    steps: [
      ['The photo', 'There is no text in the file, because it is not a PDF. The model has only the picture.'],
      ['Which fields', 'Supplier, lines, tax, total, due date.'],
      ['With evidence', 'For the total, it adds the text it read: “Gesamt € 418,20”.'],
      ['Five fields', 'The due date is under the coffee stain, so it is empty.', '{ "vendorId": "v_laundry", "totalCents": 41820, "dueDate": null }'],
    ],
  },
  schema: {
    who: 'The total of the laundry invoice is written',
    story: 'The model has to fill in “totalCents”.',
    steps: [
      ['The rule', 'After “totalCents” comes a whole number.'],
      ['“€” is not possible', 'Neither is “about”. Only digits are left.'],
      ['4, 1, 8, 2, 0', 'Under the coffee stain, the 8 looks a little like a 3. The rule would have allowed 41320 as well.'],
      ['null is allowed', 'For the due date nothing is legible. Without null, the model would have made up a date.'],
    ],
  },
  erp: {
    who: 'The accounts reply to the laundry invoice',
    story: 'The accounting system is from 2009. Four things can happen.',
    steps: [
      ['“Created”', 'It is in the accounts, and is paid on Friday.'],
      ['“Already exists”', 'A worker crashed yesterday after entering it. Everything is fine.'],
      ['“Cost centre missing”', 'It will be missing the next time too. Ms Huber in accounting adds it.'],
      ['No reply after 30 seconds', 'Perhaps it is in, perhaps it isn’t. The worker sends it again with the same key, and gets “already exists”.'],
    ],
  },
  validator: {
    who: 'Is the laundry invoice right?',
    story: '€418.20, for 1,230 towels.',
    steps: [
      ['Does it add up?', '€348.50 plus €69.70 tax is €418.20. Yes.'],
      ['Do we know them?', 'The laundry is in the list, but the bank account is a different one from last month.'],
      ['Is that usual?', 'Between €380 and €450 every month. This fits.'],
      ['One finding', '“Bank account has changed.” That might be a fraud, so a person calls the laundry.'],
    ],
  },
  review: {
    who: 'Ms Huber checks the laundry’s bank account',
    story: 'She works through about 60 cases a day.',
    steps: [
      ['The next case', 'The laundry comes first, because it is due on Friday.'],
      ['The place is marked', '“Bank account has changed”, with the old and new number, and a frame around it in the photo.'],
      ['One phone call', 'The laundry has really changed its bank. She confirms, and the checks run again.'],
      ['Remembered', 'The new number is now in the list. Next month nobody has to look at it.'],
    ],
  },
  dlq: {
    who: 'An invoice that nobody can open',
    story: 'A supplier has protected its PDF with a password.',
    steps: [
      ['Three attempts', 'Each time the worker fails with “cannot open file”.'],
      ['To one side', 'The other invoices go on. This one waits in the second queue.'],
      ['One message', '“23 files from Alpin Foods cannot be opened.” Not 23 messages.'],
      ['Solved', 'The supplier sends the password. The program gets a new line, and all 23 go through.'],
    ],
  },
  ledger: {
    who: 'The same invoice twice',
    story: 'The reception uploads the photo at noon, and the night porter uploads it again.',
    steps: [
      ['The fingerprint of the file', 'The same photo gives the same key both times.', '9f2c…e41a'],
      ['At night: found', '“Entered at 12:04.” The worker stops here.'],
      ['At noon: not found', 'So it was sent to the accounts, together with the key.'],
      ['Then noted', 'Only after “Created” did 9f2c…e41a go into the table.'],
    ],
  },
  agent: {
    who: 'An agent processes the laundry invoice',
    story: 'It needs four calls to the model where the fixed program needs one.',
    steps: [
      ['“I should read the invoice first”', 'That was clear before. It costs two seconds.'],
      ['It reads', 'This is the same call as in the fixed program.'],
      ['“Now I should check the total”', 'The photo and all the fields are sent again to reach this conclusion.'],
      ['348.50 + 69.70', 'The model adds up. Usually it gets this right.'],
    ],
  },
})
