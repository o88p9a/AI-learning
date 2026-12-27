import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  replyLoop: {
    who: 'A bank’s chat assistant answers a customer',
    story: 'A customer asks “How do I block my card?”. The reply is 60 tokens long, so this loop runs 60 times.',
    steps: [
      ['Instructions and question', 'The first round reads 900 tokens of bank instructions plus the question. Round 30 reads the same text plus the 29 tokens written so far.', 'How do I block my card?\nOpen the app and tap'],
      ['Cut into tokens', 'The question becomes seven tokens. Common words are one token each, and the question mark is its own.', 'How| do| I| block| my| card|?'],
      ['One pass on a GPU', 'The whole text goes through every layer. The bank pays for each of the 60 passes as one output token.'],
      ['“Cards” leads', 'After “tap”, the model has seen the bank’s instructions, so the name of the menu gets most of the probability.', '" Cards" 91%   " the" 4%   " on" 2%'],
      ['“Cards” is picked', 'The bank uses a low temperature, so the top token nearly always wins. It is added to the text and the loop runs again, until the end token.'],
    ],
  },
  insideModel: {
    who: 'A bank’s chat assistant reads “block my card”',
    story: 'To answer well, the model has to work out that “card” means a payment card and “block” means disabling it.',
    steps: [
      ['“card” becomes numbers', 'The token selects its learned list. At this point it could still be a birthday card, a playing card or a bank card.'],
      ['“card” looks back', 'It collects information from “block”, “my” and the bank’s instructions, and moves towards the payment card.'],
      ['Known facts are added', 'Patterns from training are mixed in: a blocked card usually has to do with loss or theft.'],
      ['Scores for the next token', 'The last token now holds enough context to score “Open” and “You” high, and “Happy” low.'],
    ],
  },
  sendMessage: {
    who: 'A clinic’s booking assistant gets a message',
    story: 'At 21:40 a patient types “Can I move Thursday’s appointment?”. The clinic wrote the app and the backend, and rents the model.',
    steps: [
      ['Patient app', 'Shows the message at once and sends it to the clinic’s own server, with the patient’s session.', 'POST /chat  { "text": "Can I move Thursday’s appointment?" }'],
      ['Clinic server', 'Knows who is signed in, loads the last six messages and the appointment, and adds the clinic’s rules on moving appointments.'],
      ['Model provider', 'Checks the clinic’s key and its limit per minute. The server sees only text. It does not know that this is a patient.'],
      ['Rented GPUs', 'Read about 1,400 tokens of rules, history and appointment, then write a reply of 70 tokens.'],
      ['Reply on the phone', 'Words appear as they are made. The server saves the reply, checks that it finished normally, and shows two free times as buttons.', 'stop_reason: "end_turn"'],
    ],
  },
  buildRequest: {
    who: 'A clinic’s server prepares one request',
    story: 'The patient typed six words. The request that reaches the model is about 1,400 tokens long.',
    steps: [
      ['Patient 2207, 4 messages today', 'The session is valid, and the clinic’s limit is 50 messages a day.'],
      ['Six earlier messages', 'Loaded from the clinic’s database, so “Thursday’s appointment” has something to refer to.'],
      ['Thursday, 10:20, Dr. Osei', 'Only this patient’s appointments are loaded. The query filters on patient 2207, whatever the message says.'],
      ['Old visits left out', 'Twelve past visits would add 3,000 tokens and help nobody, so only the next appointment goes in.'],
      ['Sent with a 30 second limit', 'If the provider does not answer, the server tries once more and then shows the clinic’s phone number.'],
    ],
  },
  twoPhases: {
    who: 'A lawyer asks for a summary of a contract',
    story: 'The contract is 40,000 tokens long and the summary 400. The two phases take very different amounts of time per token.',
    steps: [
      ['40,000 tokens are read', 'All of them go through together. The lawyer looks at an empty screen for a few seconds.'],
      ['400 tokens are written', 'One pass each. At 80 tokens a second the text takes five more seconds to appear.'],
    ],
  },
  nextToken: {
    who: 'A code editor suggests the rest of a line',
    story: 'A developer has typed “for (const user of ”. The editor asks a model for the next few tokens and shows them in grey.',
    steps: [
      ['Text so far', 'The editor sends the open file up to the cursor, about 1,200 tokens.', 'const users = await loadUsers()\nfor (const user of '],
      ['Likely next tokens', 'The array was defined one line above, so its name gets nearly all of the probability.', 'users 96%   Object 1%   data 1%'],
      ['Pick and repeat', 'The editor always takes the top token, because a surprising suggestion is a useless one here.', 'users) {'],
      ['Shown in grey', 'After a few tokens the editor stops. The developer presses Tab to accept, or keeps typing and the predictions change.'],
    ],
  },
  onePrediction: {
    who: 'A code editor asks for one token',
    story: 'The text ends with “for (const user of ”, and the next token has to come from a list of 100,000.',
    steps: [
      ['1,200 token numbers', 'The file up to the cursor, cut into tokens.'],
      ['1,200 lists of numbers', 'The token “users” gets the same list here as in any other file. Its meaning in this file comes later.'],
      ['Layers connect the lines', 'The last position collects information from “const users = await”, one line up, and from the loop that was just started.'],
      ['100,000 scores', 'Every token in the vocabulary gets one, including “banana”.'],
      ['“users” 96%', 'Scaled to percentages. “banana” ends up at practically zero.'],
    ],
  },
  rings: {
    who: 'One phone uses all four in a single minute',
    story: 'You pick up your phone, check your mail and ask an assistant a question. Each step belongs to a different box.',
    steps: [
      ['Alarm rules', '“If it is 7:00, ring” is ordinary code. A navigation app that searches for the shortest route already counts as AI, but nothing in it is learned.'],
      ['Spam folder', 'Machine learning. The filter learned its word weights from messages that people had marked as spam.'],
      ['Face unlock', 'Deep learning. A network with many layers turns the camera picture into numbers and compares them with yours.'],
      ['Chat assistant', 'A large language model. It is a deep network as well, trained on text and able to write it.'],
    ],
  },
  layersOfNetwork: {
    who: 'A bakery sorts photos of its bread',
    story: 'A camera above the belt takes a picture of every loaf. A small network decides whether it is burnt.',
    steps: [
      ['Photo of a loaf', '224 by 224 pixels with three colours each: about 150,000 numbers.'],
      ['Edges and colours', 'The first layers react to dark patches and to the line between crust and belt.'],
      ['Crust, cracks, burnt rim', 'Later layers combine these into shapes that matter for bread.'],
      ['Burnt: 94%', 'Above 80%, an air jet pushes the loaf off the belt.'],
    ],
  },
  history: {
    who: 'One insurer’s mail desk through the decades',
    story: 'The task never changes: read a customer’s letter and send it to the right team. What the software can do about it does.',
    steps: [
      ['Fixed forms', 'Software cannot read free text. Customers fill in a form with a code for their request.'],
      ['Word counts', 'A filter learns from sorted mail that “windscreen” usually means a car claim. Sarcasm and typos defeat it.'],
      ['Scanned photos', 'Deep networks read handwriting and recognise the dented bumper in the picture.'],
      ['Better translation', 'Transformer models translate letters from abroad well enough to route them.'],
      ['Three examples are enough', 'Instead of thousands of sorted letters, a prompt with a few examples sorts a new kind of request.'],
      ['Staff use it directly', 'Clerks paste a letter into a chat and ask for a summary and a draft reply.'],
      ['An agent works the case', 'It reads the letter, looks up the policy, asks for the missing photo, and passes payments to a person.'],
    ],
  },
  learned: {
    who: 'A webshop’s spam filter turns against its own customers',
    story: 'The shop’s filter for contact messages was trained on last year’s messages. In December, real customers start to land in the spam folder.',
    steps: [
      ['Last year’s labels', '4,000 messages, marked by staff. “Gift card” appears almost only in spam.'],
      ['The learned number', 'The filter gives “gift” and “card” a high positive number. Nobody wrote that down anywhere.', 'gift +1.9   card +1.2'],
      ['December', 'The shop starts to sell gift cards, and “My gift card does not work” goes to spam.'],
      ['The fix is data', 'There is no line of code to change. Staff add 150 real gift card questions with the right label and train again.', 'gift +0.1   card −0.3'],
    ],
  },
  fileSize: {
    who: 'A hospital runs a model on its own server',
    story: 'Patient letters may not leave the building. The hospital has one GPU with 80 GB and wants the largest model that fits.',
    steps: [
      ['First choice: 70 billion', 'At 16 bits per number, the file is 140 GB. It does not fit.', '70 billion × 2 bytes = 140 GB'],
      ['Rounded to 8 bits', '70 GB fits, but leaves 10 GB for the conversations of everyone who uses it at once.', '70 billion × 1 byte = 70 GB'],
      ['Rounded to 4 bits', '35 GB leaves room for long letters and several doctors at a time.', '70 billion × 0.5 byte = 35 GB'],
      ['Tested on 200 letters', 'Both versions summarise the same letters. The hospital keeps the 4-bit file, because doctors found no difference that mattered.'],
    ],
  },
  rounding: {
    who: 'A phone maker shrinks a keyboard model',
    story: 'The model that suggests words has 1 billion numbers. At 16 bits it would take 2 GB of the phone’s memory, at 4 bits half a gigabyte.',
    steps: [
      ['0.70, −0.21, 0.05', 'Three of the billion numbers, exactly as trained.'],
      ['Steps of 0.10', 'The largest in this group is 0.70. Divided by 7, that gives the step.'],
      ['7, −2, 1', 'Each one now takes half a byte. The step size is stored once for the group.'],
      ['0.70, −0.20, 0.10', 'What the keyboard calculates with. The small number changed most, and the suggestions stay nearly the same.'],
    ],
  },
  assistant: {
    who: 'A start-up downloads the wrong file',
    story: 'Two files of the same open model are offered: “8B” and “8B-Instruct”. The team builds its help chat on the first one.',
    steps: [
      ['The question', 'A user asks how to reset a password.', 'How do I reset my password?'],
      ['The base model continues', 'It has seen many FAQ pages, so it writes more questions instead of an answer.', 'How do I change my email address?\nHow do I delete my account?'],
      ['The team switches', '“Instruct” is the same network after training on conversations.'],
      ['The assistant answers', 'It replies to the question, writes the end marker and stops.', 'Open Settings, choose Security, then Reset password.<|im_end|>'],
    ],
  },
  baseToAssistant: {
    who: 'A bank trains an assistant for its advisers',
    story: 'The bank starts from an open base model and wants it to answer questions about its own mortgage rules.',
    steps: [
      ['An open base model', 'It can continue a mortgage brochure, but it does not answer questions.'],
      ['3,000 written answers', 'Advisers write good answers to real questions, including “I do not know, ask the credit team”.'],
      ['5,000 pairs', 'For each question an adviser picks the better of two answers. Short answers with a rule number usually win.'],
      ['Interest calculations', 'It solves sums whose results a program can check, and is rewarded for the right ones.'],
      ['The adviser’s assistant', 'It answers in the bank’s style, asks for the missing income figure, and refuses to promise a loan.'],
    ],
  },
  alone: {
    who: 'A hotel sorts its wish list for an assistant',
    story: 'The manager wants four features. For each one, the team asks what the model must see and who carries out the result.',
    steps: [
      ['“Answer in the guest’s language”', 'The model can do this alone. The guest’s message is in front of it and it knows the languages.'],
      ['“Say if the pool is open”', 'It needs help. Opening hours change, so the app puts today’s hours in the prompt.'],
      ['“Book a table”', 'It needs help. The model writes a booking request, and the hotel’s code checks it and makes the booking.'],
      ['“Remember nut allergies”', 'It needs help. The app stores the allergy with the guest’s profile and sends it along each time.'],
    ],
  },
  helpAsText: {
    who: 'A hotel guest asks about the pool',
    story: 'The pool closes early today for cleaning. The model cannot know that until somebody tells it.',
    steps: [
      ['“Can I swim tonight?”', 'The guest writes at 18:10.'],
      ['The app reads the schedule', 'It finds today’s entry in the hotel’s own system.', 'pool: closes 19:00 (cleaning)'],
      ['Both go into one text', 'Guest question, schedule and the current time.'],
      ['A friendly answer', '“Yes, but be quick: the pool closes at 19:00 today for cleaning. It opens again at 7:00.”'],
    ],
  },
})
