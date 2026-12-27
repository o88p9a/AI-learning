import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  dice: {
    who: 'A brewery uses one model for two jobs',
    story: 'The office reads delivery notes with it, and marketing invents names for new beers. The same model needs opposite settings.',
    steps: [
      ['Delivery note, temperature 0', 'The number on the note has one right reading. A run repeated 20 times should give the same number 20 times.', 'DN-40718  DN-40718  DN-40718'],
      ['Beer names, temperature 0', 'Twenty runs give nearly the same name, the most ordinary one.', 'Golden Hop  Golden Hop  Golden Hop'],
      ['Beer names, temperature 1', 'Less likely words get their turn, and the list becomes useful.', 'Harbour Fog  Second Bicycle  Late Ferry'],
      ['Beer names, temperature 2', 'Rare tokens win too often and the names fall apart. The brewery settles on 1.', 'Moor quil Ferry%  Hopen the the'],
    ],
  },
  cutoffs: {
    who: 'A publisher’s story tool goes off the rails',
    story: 'Authors use an open model to try out ideas. About once a page a word from another language or a stray symbol appears, and the story turns strange.',
    steps: [
      ['No cutoff', 'Each odd token has a chance far below 0.1%, but tens of thousands of them together get 3%. On a page of 400 tokens, that is about 12 hits.'],
      ['Top-k 40', 'The odd ones are gone. But after “Once upon a”, 39 wrong words are still in the draw next to “time”.'],
      ['Top-p 95%', 'After “Once upon a” only “time” is left. After “She opened the door and saw”, 200 words stay.'],
      ['What authors notice', 'The surprises are now in the story and no longer in the spelling.'],
    ],
  },
  scoresToToken: {
    who: 'A shop’s product texts, one token at a time',
    story: 'The text so far: “This warm wool jumper is”. The shop runs an open model with temperature 0.7 and top-p 90%.',
    steps: [
      ['Raw scores', 'One for each of 128,000 tokens.', 'perfect 9.1   warm 8.8   ideal 8.6   made 8.4'],
      ['“warm” is lowered', 'It has already been used in this sentence, so it loses a point.', 'warm 7.8'],
      ['Divided by 0.7', 'The gaps grow, and the leaders move ahead.'],
      ['Three words stay', '“perfect”, “ideal” and “made” together pass 90%.'],
      ['54%, 26%, 20%', 'The three share 100%.'],
      ['“ideal”', 'Drawn this time. The next jumper gets a different sentence.'],
    ],
  },
  stop: {
    who: 'A clinic’s letters are cut in half',
    story: 'A tool turns dictated notes into letters. One in fifty letters ends in the middle of a sentence, and nobody knows why.',
    steps: [
      ['The limit', 'A developer set 500 tokens, because the letters in the test were short.', 'max_tokens: 500'],
      ['A long letter', 'A patient with six medicines needs 640 tokens. The model writes 500 and is stopped.', '… and 5 mg of'],
      ['The API said so', 'The reason was in every reply, but no code looked at it.', 'stop_reason: "max_tokens"'],
      ['The fix', 'The limit is raised to 2,000. If a letter still reaches it, the tool shows an error instead of half a dose.'],
    ],
  },
  requestPhases: {
    who: 'A helpline agent waits for a suggested reply',
    story: 'The customer is on the phone. The tool sends the call so far, 3,000 tokens, and gets a suggestion of 120 tokens.',
    steps: [
      ['0.4 seconds', 'The call so far is read at once.'],
      ['The first words', 'The agent can start to read while the rest is still being written.'],
      ['1.5 seconds more', '120 tokens at 80 per second. When suggestions were 400 tokens long, this took five seconds, and agents stopped using them.'],
      ['End token', 'The tool shows “Copy” only now, so that nobody sends half a sentence.'],
    ],
  },
  speculative: {
    who: 'A code editor completes a function',
    story: 'Most of the code is predictable. A small model drafts it, and the large model only checks.',
    steps: [
      ['Five tokens in a flash', 'The small model proposes the obvious continuation.', 'return items.filter((item'],
      ['One check', 'The large model looks at all five together, in about the time it needs for one token.'],
      ['Four accepted', 'It would have written “i” instead of “item”, so it corrects that token. The code appears about three times as fast.'],
    ],
  },
  thinking: {
    who: 'A tax adviser’s tool has two buttons',
    story: '“Quick answer” runs without thinking, “Work it out” with it. The tool writes 60 tokens per second.',
    steps: [
      ['“Which form is it?”', 'A quick answer: 80 tokens in under two seconds. Thinking would not change it.'],
      ['“Can she deduct the home office?”', 'Four rules and two exceptions apply. The quick answer misses one of the exceptions.'],
      ['The same with thinking', '3,000 tokens of notes and then 200 tokens of answer. It checks the exception and gets it right.', '3,200 ÷ 60 ≈ 53 seconds'],
      ['The price', 'The output costs 16 times as much as the answer alone. For a client’s tax return that is worth it, and for the name of a form it is not.'],
    ],
  },
  stepByStep: {
    who: 'A caterer orders bread for 36 guests',
    story: 'Each guest gets 14 small rolls over a long weekend. The assistant works out the order.',
    steps: [
      ['30 × 14 = 420', 'The easy part first.'],
      ['6 × 14 = 84', 'The rest of the guests.'],
      ['420 + 84 = 504', 'Both results are on the page, so nothing has to be remembered.'],
      ['504 rolls', 'Copied into the order. An early version that answered at once said 494.'],
    ],
  },
  rounding: {
    who: 'A test fails every few nights',
    story: 'A team tests its summary tool at temperature 0 and compares the text with a saved copy. Nothing has changed, and still the test fails now and then.',
    steps: [
      ['Monday: passes', 'The summary starts with “The meeting decided to”.'],
      ['Tuesday: fails', 'It starts with “The team decided to”. Both words had almost exactly the same score.', 'meeting 0.41268   team 0.41267'],
      ['Not a bug in the prompt', 'The provider’s server was busier that night and added up its numbers in another order.'],
      ['A better test', 'It now checks that all three decisions are mentioned, and runs five times. It has been stable since.'],
    ],
  },
  traffic: {
    who: 'Two summaries of the same meeting',
    story: 'The same request is sent at 9:00, when the provider is busy, and again at 3:00 at night.',
    steps: [
      ['64 requests, then 5', 'That many customers share the GPU at each time.'],
      ['Other groups', 'The same numbers are added in a different order.'],
      ['0.41268 or 0.41266', 'The score of “meeting” differs in the last digit.'],
      ['“team” wins at night', 'Its score of 0.41267 lies between the two.'],
      ['Two different texts', 'Both are correct summaries. After the third word they have little in common.'],
    ],
  },
})
