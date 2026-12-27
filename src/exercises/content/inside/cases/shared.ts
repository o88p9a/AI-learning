import { cases } from '../../../../components/diagrams/realCase'

/** Cases for the parts that several designs have in common. */
export const CASES = cases({
  nextToken: {
    who: 'An assistant tells a guest when breakfast is served',
    story: 'A hotel guest asks: “When can I have breakfast?” The answer starts to appear after half a second.',
    steps: [
      ['1,240 tokens', 'The question has only 6 of them. The rest is the hotel’s information and the rules for the assistant.'],
      ['All of it is read', 'This takes 0.4 seconds, and nothing is visible yet.'],
      ['“Breakfast”', 'It has 71%, ahead of “You” with 14%. At a low temperature it is chosen almost every time.'],
      ['The guest sees it', '“Breakfast” appears, and 20 milliseconds later “ is”. After 18 rounds it says: “Breakfast is served from 6:30 to 10:30, on the ground floor.”'],
    ],
  },
  readPrompt: {
    who: 'The word “it” in a guest’s message',
    story: '“I left my umbrella in the bar. Is it still there?”',
    steps: [
      ['Every word becomes numbers', '“it” gets the same list of numbers as in any other text.'],
      ['Looking back', '“it” takes in most from “umbrella”. Now it stands for an umbrella in a bar.'],
      ['Remembered', 'When the guest adds “It’s blue”, the model does not have to read the first message again.'],
      ['The first word', 'After the last token, “Let” comes out on top. It becomes “Let me check with the bar.”'],
    ],
  },
  promptCache: {
    who: 'A hotel saves on its assistant’s bill',
    story: 'Every request begins with 5,000 tokens about the hotel. There are 2,000 requests a day.',
    steps: [
      ['The hotel first', 'Rooms, prices, rules and tools. They change perhaps once a week.'],
      ['The guest last', '“Good evening, Mrs Okafor” used to be the first line. Now it comes after the hotel’s information.'],
      ['Request number 2', 'The first 5,000 tokens are the same as before, so they cost a tenth. The match ends at the guest’s name.'],
      ['The conversation is kept too', 'If Mrs Okafor asks again two minutes later, her first question also comes from the cache.'],
    ],
  },
  similarAnswers: {
    who: 'A gym answers questions from its store of old answers',
    story: '“Can I pause my membership?” Somebody asked something like that yesterday.',
    steps: [
      ['The question as numbers', '“Can I pause my membership?” becomes a list of 1,024 numbers.'],
      ['The closest one', 'Yesterday’s “How do I end my membership?” has a similarity of 0.93.'],
      ['Above the threshold', 'The limit is 0.92. To the cache, both questions are the same.'],
      ['The wrong answer', 'The member reads how to cancel, although they only wanted to pause for a month.'],
    ],
  },
  threshold: {
    who: 'The gym looks at three pairs of questions',
    story: 'It wants to know whether a different limit would have helped.',
    steps: [
      ['Right', '“When do you open?” and “What time do you open?” One answer fits both.'],
      ['Wrong', '“Can I bring a friend?” and “Can I bring a dog?” Almost the same words, but the answers are yes and no.'],
      ['Missed', '“is there parking” and “where do I leave my car”. The stored answer would have been right.'],
    ],
  },
  queue: {
    who: 'A photo lab prints wedding albums',
    story: 'On Monday morning 400 orders arrive at once. The lab can print 30 an hour.',
    steps: [
      ['Album 212 is accepted', 'The couple sees “We have your order” at once, although printing will take place in the afternoon.'],
      ['Printer 3 takes it', 'For the next 40 minutes, no other printer sees album 212.'],
      ['It prints', '80 pages. It is a thick album, so the printer asks for 20 minutes more.'],
      ['Done', 'The order disappears from the queue. If printer 3 had broken down, printer 1 would have taken over.'],
    ],
  },
  twice: {
    who: 'Album 212 is printed twice',
    story: 'Nobody made a mistake, and nothing looks broken.',
    steps: [
      ['Printer 3 finishes', 'The album lies in the tray.'],
      ['The power goes out', 'One second before the printer could report that it was done.'],
      ['40 minutes pass', 'The queue sees an order that nobody has finished.'],
      ['Printer 1 begins', 'If it first checks whether there already is an album 212, it stops. If not, the lab pays for 80 pages again.'],
    ],
  },
  evals: {
    who: 'A museum’s assistant sends visitors to the wrong floor',
    story: '“Where are the dinosaurs?” “On the second floor.” They moved to the ground floor in spring.',
    steps: [
      ['60 real questions', 'From the last month, among them 14 with wrong answers.'],
      ['How to score', 'For questions about places, code looks for the right floor. For the tone, a second model answers yes or no.'],
      ['Old against new', 'The new version looks up the floor plan. Both versions answer the same 60 questions.'],
      ['46 become 57', '13 are now right that used to be wrong. But 2 about opening hours are wrong now, and the team looks at those before the release.'],
    ],
  },
  score: {
    who: 'Three ways to check “Where are the dinosaurs?”',
    story: 'The museum wants to know whether an answer is good.',
    steps: [
      ['Code', 'Does it say “ground floor”? That takes a millisecond and is always the same.'],
      ['A second model', '“Does the answer mention that the lift is out of order? Yes or no?” A few words of code could not decide that.'],
      ['Two people from the museum', 'They read 30 answers and mark the good ones. The second model agrees with them on 28.'],
    ],
  },
})
