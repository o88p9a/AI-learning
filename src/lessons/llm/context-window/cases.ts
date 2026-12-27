import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  fillWindow: {
    who: 'A law firm’s assistant runs out of room',
    story: 'The model has a window of 200,000 tokens. A lawyer uploads everything about a case and then starts to ask questions.',
    steps: [
      ['The fixed part', 'Instructions and 12 tools take 11,000 tokens before anybody has asked anything.'],
      ['Nine contracts', '150,000 tokens. There is still room, and the first answers are good.'],
      ['Two hours of questions', 'The conversation adds 30,000 tokens. Now 9,000 are left.'],
      ['“Write the full report”', 'The report needs about 12,000 tokens, so it would be cut off. The tool takes the four contracts that matter for the report and leaves out the rest.', '11,000 + 64,000 + 30,000 = 105,000 used'],
    ],
  },
  resend: {
    who: 'A language tutor app and its bill',
    story: 'A pupil practises Spanish for 40 turns. Each turn adds about 150 tokens, and the instructions take 2,000.',
    steps: [
      ['Turn 1', 'The app sends 2,150 tokens.'],
      ['Turn 40', 'It sends 8,000 tokens, though the pupil typed six words.'],
      ['The whole lesson', 'The pupil and the tutor wrote 6,000 tokens. The model read about 200,000.'],
      ['With a cache', 'The start of each request is the same as last time and costs a tenth. The lesson is now billed like about 28,000 tokens.'],
    ],
  },
  thirdRequest: {
    who: 'The third message in a pizza chat',
    story: 'A guest orders step by step. This is everything the app sends when the guest writes “And a cola”.',
    steps: [
      ['The pizzeria’s rules', 'Menu, prices and opening hours, for the third time.'],
      ['“A margherita please”', 'The guest’s first message.'],
      ['“Which size?”', 'The assistant’s own question. Without it, the next line would make no sense.'],
      ['“Large”', 'The second message.'],
      ['“One large margherita, €11”', 'The assistant’s confirmation.'],
      ['“And a cola”', 'The only new line. The model needs all the others to know what “and” refers to.'],
    ],
  },
  fourStrategies: {
    who: 'A travel agent’s chat after 80 messages',
    story: 'Early in the chat, the customer said that their son is allergic to nuts. Now they ask for restaurant tips, and the window is full.',
    steps: [
      ['Drop the oldest', 'The allergy was in message 4. It is gone, and the assistant recommends a place that is famous for its peanut sauce.'],
      ['Summarise', 'The summary says “family of four, beach holiday”. The allergy is only there if the prompt asked for health needs.'],
      ['Store the facts', 'When the allergy was mentioned, code saved it. It is part of every prompt from then on.', 'allergy: nuts (son, 7)'],
      ['Search', '“Restaurant” finds the messages about food, including message 4. The agency uses stored facts for allergies and search for everything else.'],
    ],
  },
  compaction: {
    who: 'A coding assistant works on one bug all afternoon',
    story: 'It has read 30 files and run the tests 14 times. The window holds 200,000 tokens.',
    steps: [
      ['160,000 tokens', 'The limit of 80% is reached, in the middle of the work.'],
      ['One page of notes', 'The goal, what was tried, and the exact names.', 'Goal: fix double booking\nCause: missing lock in reserveSeat()\nOpen: test “two users, one seat” still fails'],
      ['Notes replace 150,000 tokens', 'File contents and old test output go. The assistant can read a file again if it needs to.'],
      ['The last test run stays', 'Word for word, because the next step depends on its exact error message.'],
    ],
  },
  focus: {
    who: 'A hotel chain’s assistant quotes the wrong checkout time',
    story: 'A guest in Vienna asks until when they can stay. To be safe, the app sends the house rules of all 14 hotels.',
    steps: [
      ['14 sets of rules', 'All of them say “Checkout is at …”, with four different times.'],
      ['“11:00”', 'Correct for Prague. In Vienna it is 12:00. The right line was there, among 13 lines that look like it.'],
      ['Only Vienna', 'Code knows from the booking which hotel it is and sends one set of rules: 700 tokens instead of 9,800.'],
      ['“12:00”', 'There is nothing left to confuse it with, and the request costs a fraction.'],
    ],
  },
  promptOrder: {
    who: 'An insurer compares two long policies',
    story: 'An adviser wants to know whether flood damage is covered in both.',
    steps: [
      ['Two policies', 'Policy A and policy B, each in its own tag with its name, 30,000 tokens in total.'],
      ['How to answer', '“Quote the sentence and name the policy. If a policy says nothing, write that.”'],
      ['“Is flood damage covered?”', 'The very last line. With the question at the top, the model answered for policy B only.'],
    ],
  },
  cacheOrder: {
    who: 'A museum guide app halves its waiting time',
    story: 'Every question comes with the museum’s catalogue of 25,000 tokens. Visitors wait two seconds for the first word.',
    steps: [
      ['Date and time first', 'The prompt starts with “It is 14:03:27”. It is different for every visitor, so nothing after it can be reused.'],
      ['Moved to the end', 'Now the prompt starts with the instructions and the catalogue, and ends with the time and the question.'],
      ['99% reused', 'The second visitor’s request starts with the same 25,000 tokens as the first one’s.'],
      ['0.5 seconds', 'The first word comes sooner and the input costs about a tenth. The answer is the same.'],
    ],
  },
  cachedStart: {
    who: 'The second visitor asks about a painting',
    story: 'Three minutes ago, someone else asked the museum guide about the café.',
    steps: [
      ['The same start', 'Instructions and catalogue match, token for token.'],
      ['25,000 tokens loaded', 'The numbers calculated for the first visitor are still in memory.'],
      ['40 tokens read', '“It is 14:06. Who painted the lady in room 5?”'],
      ['A new answer', 'It has nothing to do with the café. Only the reading was reused.'],
    ],
  },
})
