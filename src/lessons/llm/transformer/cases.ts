import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  startToEnd: {
    who: 'A phone keyboard suggests the next word',
    story: 'Someone types “See you at the” in a message to a friend. A small model on the phone runs through all the steps for one suggestion.',
    steps: [
      ['4 tokens', '“See you at the” becomes four numbers.'],
      ['4 lists of numbers', 'Each number selects its row, and the order of the words is added.'],
      ['Through the layers', '“the” collects “See you at”. After a few layers it stands for “a place or time to meet”.'],
      ['Only “the” counts', 'The lists of the first three words have done their work. The last one goes on.'],
      ['50,000 scores', 'The keyboard only needs the best three.'],
      ['airport 9%, party 7%, station 6%', 'Shown above the keys. The person taps “station”, and everything runs again with five words.'],
    ],
  },
  oneLayer: {
    who: 'A keyboard model reads “the” in “See you at the”',
    story: 'One of its layers, seen from the last word.',
    steps: [
      ['Rescaled', 'The list for “the” is brought to a standard size.'],
      ['Reads “See you at”', 'It learns that somebody is arranging to meet.'],
      ['Added', '“the” still says “a noun follows”, and now also “meeting”.'],
      ['Rescaled again', 'So the next part gets numbers of a normal size.'],
      ['“Meeting” plus “the”', 'This combination matches a learned pattern: places where people meet.'],
      ['Added', 'The list now leans towards “station”, “airport” and “party”. The next layer refines it.'],
    ],
  },
  lens: {
    who: 'A phone maker makes its keyboard faster',
    story: 'Suggestions must appear within 20 milliseconds on old phones. The team measures after which layer the answer no longer changes.',
    steps: [
      ['After layer 2', 'The guesses for “See you at the” are only words that often follow “the”.', 'same, first, end'],
      ['After layer 7', 'Places appear.', 'airport, station, top'],
      ['After layer 9 of 12', 'For 8 out of 10 messages, the best three words are already final.'],
      ['Leave early', 'On old phones the model now stops at layer 9 when it is sure enough. It saves a quarter of the time.'],
    ],
  },
  logitLens: {
    who: 'A team checks one suggestion layer by layer',
    story: 'They want to know when “station” shows up in “See you at the”.',
    steps: [
      ['Stop after layer 7', 'Take the list of numbers for “the” at that point.'],
      ['Rescale it', 'As the model would do at the very end.'],
      ['Compare with all words', 'One score for each entry of the vocabulary.'],
      ['station 4%', 'It was 0.1% after layer 5. So layers 6 and 7 do most of the work for this message.'],
    ],
  },
  whoLooks: {
    who: 'A bank reads “The customer sold her car because it was too expensive”',
    story: 'The bank’s assistant has to know what was too expensive: the car, or the customer’s insurance from the sentence before.',
    steps: [
      ['Attention on “it”', '“it” may read every earlier word. “car” and “sold” get most of the weight.'],
      ['Feed-forward on “it”', 'On its own, “it” now carries “the car, being sold”. That matches patterns about running costs.'],
      ['No looking ahead', '“expensive” comes after “it”, so “it” cannot use it. “expensive” itself reads back and connects the price to the car.'],
      ['The summary', '“Customer sold the car because of its cost.” The assistant suggests ending the car insurance.'],
    ],
  },
  attentionHead: {
    who: 'A bank’s assistant resolves “it”',
    story: 'One attention head in “The customer sold her car because it was too expensive”.',
    steps: [
      ['“it” asks: which thing?', 'Its query looks for a noun that was mentioned before. The key of “car” says “a thing, just mentioned”.'],
      ['car 6.1, customer 3.9, sold 3.2', 'The scores for the words that match best.'],
      ['car 82%, customer 9%, sold 5%', 'As shares that add up to 100% with the remaining words.'],
      ['Mostly “car”', '“it” now carries 82% of what “car” had to pass on.'],
    ],
  },
  widen: {
    who: 'A support tool reads “refund” after “angry”',
    story: 'Attention has already mixed “angry” into the word “refund”. Now that single token is processed.',
    steps: [
      ['“refund”, with anger', 'One list of 768 numbers.'],
      ['3,072 pattern checks', 'Among them, as an illustration: “payment”, “complaint” and “weather”.'],
      ['Most are silent', '“Payment” and “complaint” stay on. “Weather” and nearly everything else is set to about zero.'],
      ['Back to 768 numbers', 'The active patterns write “urgent, money back”.'],
      ['Added to the token', 'The next layers can use it, and the reply starts with an apology.'],
    ],
  },
  stream: {
    who: 'A doctor’s dictation: “the patient was allergic to …”',
    story: 'A speech tool suggests the next word. This follows, in simplified form, what builds up in the last token on the way through the layers.',
    steps: [
      ['“to” alone', 'The start says only that something will follow.'],
      ['+ “allergic”', 'Attention adds the condition. The next word must be a substance.'],
      ['+ “patient”', 'Attention adds the setting: a hospital, so medicines are likelier than cats.'],
      ['+ “penicillin”', 'Feed-forward turns “allergic, hospital, substance” into a push towards the most common answer.'],
      ['Suggested, not written', 'The tool shows “penicillin” in grey. The doctor says “latex”, and that is what counts.'],
    ],
  },
  sharedDocument: {
    who: 'A quote for a new kitchen',
    story: 'A kitchen shop passes one document from desk to desk. Everybody adds to it and nobody starts over. A model’s layers work the same way.',
    steps: [
      ['The planner reads everything', 'The customer’s wishes and the measurements are already in it.'],
      ['Works out one part', 'Cupboards and worktop for this room.'],
      ['Adds a page', 'The measurements stay in the document, so the plumber who comes three desks later can still use them.'],
    ],
  },
  detector: {
    who: 'A bank’s model notices a scam',
    story: 'A payment note says “gift cards, urgent”. Each word alone is harmless: many people buy gift cards, and many things are urgent.',
    steps: [
      ['“gift cards” is present', 'Counts 1. A birthday present would also give 1.'],
      ['“urgent” is present', 'Counts 1. An overdue bill would also give 1.'],
      ['Minus the threshold', '1 + 1 − 1 = 1. With only one of the two it would be 0, and the detector would stay silent.', 'max(0, 1 + 1 − 1) = 1'],
      ['“Possible scam” is added', 'Later layers use it, and the assistant asks: “Did someone tell you to buy these?”'],
    ],
  },
  matchWrite: {
    who: 'A travel assistant completes “Capital of Australia:”',
    story: 'Many people would say Sydney. The model has learned a pattern that needs both words.',
    steps: [
      ['“Australia”, with “capital”', 'Attention brought “capital” over from the start of the text.'],
      ['Both directions match', '“Capital” alone would match every country, “Australia” alone would also bring up Sydney.'],
      ['Just above the threshold', 'With both present, the detector switches on.'],
      ['Pushes “Canberra”', 'It is added to the stream, and Canberra overtakes Sydney.'],
    ],
  },
  countParameters: {
    who: 'A car maker chooses a model for the dashboard',
    story: 'The voice assistant must work in tunnels, so the model runs in the car. The computer has 6 GB to spare.',
    steps: [
      ['An 8-billion model', 'At 8 bits it needs 8 GB. Too big.', '8 billion × 1 byte = 8 GB'],
      ['Half the width', 'The matrices grow with the square of the width, so half the width leaves about a quarter of the parameters.'],
      ['2 billion parameters', '2 GB. It fits next to the navigation, and it answers faster.'],
      ['Knows less, does enough', 'It no longer knows the plot of every film. It still understands “I am cold” and turns up the heating.'],
    ],
  },
  experts: {
    who: 'A provider serves one large model to thousands of companies',
    story: 'The model stores 47 billion parameters and uses 13 billion for each token. The provider works out what that means for its machines.',
    steps: [
      ['All experts are loaded', '47 billion numbers at 2 bytes: 94 GB. That takes more than one 80 GB GPU.'],
      ['Each token picks two', 'A comma in a French letter and a bracket in Python code go to different pairs.'],
      ['The speed of a small model', 'Only 13 billion numbers are used per token, so replies come quickly.'],
      ['Many customers at once', 'With hundreds of requests, all eight experts are busy all the time. A single user on a laptop would pay for the memory and leave six of them idle.'],
    ],
  },
  router: {
    who: 'The token “def” in a Python file',
    story: 'A developer’s code is read by a mixture-of-experts model with eight experts.',
    steps: [
      ['“def”', 'Its list of numbers says: Python, start of a function.'],
      ['Eight scores', 'Experts 2 and 5 score highest for this token.'],
      ['Expert 2: 70%, expert 5: 30%', 'The other six are not calculated at all.'],
      ['Two small networks run', 'About a quarter of the work of running all eight.'],
      ['0.7 × one + 0.3 × other', 'The mixed result is added to the token, and the next token may go to other experts.'],
    ],
  },
})
