import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: the help assistant of an app for rental bikes. */
export const CASES = cases({
  browser: {
    who: 'A lock that doesn’t open',
    story: 'Someone stands in the rain next to a rental bike and writes: “The lock won’t open.”',
    steps: [
      ['“The lock won’t open”', 'The phone sends these words and the number of the conversation, nothing else.'],
      ['Half a second later', 'The first event arrives: “Please check”.', 'data: {"text": "Please check"}'],
      ['The text grows', 'After two seconds it says: “Please check whether Bluetooth is switched on. Then hold your phone…”'],
      ['The tunnel', 'The connection is lost in the middle of a sentence. The app shows “Answer incomplete” and a button to try again.'],
    ],
  },
  api: {
    who: 'The server behind the bike app',
    story: '“The lock won’t open” arrives. Five steps, and most of them take milliseconds.',
    steps: [
      ['Signed in, 3 questions so far', 'Both are fine, so it goes on. This costs nothing yet.'],
      ['2,400 tokens', 'The rules, two earlier questions with their answers, and the new question.'],
      ['The call', 'If the person closes the app now, the call is cancelled as well.'],
      ['Piece by piece', '94 pieces go straight to the phone, and at the same time into one text for the store.'],
    ],
  },
  prompt: {
    who: 'What the model gets to read about the lock',
    story: '2,400 tokens, although the question has only five.',
    steps: [
      ['The rules', '“You help people with rental bikes. Never give out codes for locks.” This part is the same for everyone.'],
      ['The last two turns', '“Where is the nearest bike?” and “How much is an hour?” A question from last week is left out.'],
      ['The question', '“The lock won’t open.”'],
      ['At most 300 tokens', 'Nobody reads a long essay in the rain.'],
    ],
  },
  limiter: {
    who: 'A pupil lets a script ask questions',
    story: 'They want the assistant to do their homework, and send as many questions as they can.',
    steps: [
      ['60 to begin with', 'The bucket is full, as it is for everyone else.'],
      ['60 in the first minute', 'The bucket is almost empty. An ordinary customer asks five questions and never notices it.'],
      ['Question 62', '“Please try again in 58 seconds.” From now on, one question a minute gets through.'],
      ['Another server doesn’t help', 'The script is now talking to server 7. It reads the same number from Redis: zero.'],
    ],
  },
  gateway: {
    who: 'The model provider is down on a Saturday',
    story: '2 p.m., sunshine, and more bikes on the road than on any other day.',
    steps: [
      ['Main provider', 'The question goes out at 14:02:10.0.'],
      ['Two seconds of silence', 'At 14:02:12.0 the call is cancelled.'],
      ['The backup answers', 'At 14:02:12.6 the first words appear. The person notices only that it took a little longer.'],
      ['Skip it for now', 'After ten such failures, everyone goes straight to the backup and no longer waits two seconds.'],
    ],
  },
  breaker: {
    who: 'The same Saturday, seen by the circuit breaker',
    story: 'The main provider is down from 14:02 to 14:20.',
    steps: [
      ['Until 14:02', 'All calls go to the main provider. Of the last 20, none has failed.'],
      ['14:03: half have failed', '10 of the last 20. For 30 seconds, nobody asks the main provider any more.'],
      ['One test every 30 seconds', 'It fails again and again. The one after 14:20 works, and everything is as before.'],
    ],
  },
  store: {
    who: 'A conversation in the table',
    story: 'The person with the locked bike writes three messages in ten minutes.',
    steps: [
      ['Row 1', '“The lock won’t open”, 14:02:10. It is saved before the model knows about it.'],
      ['“It still doesn’t”', 'With the second message, the server fetches the first two rows. Only then does “it” make sense to the model.'],
      ['Row 4: cut off', 'The phone had no signal in the tunnel. The answer is complete in the table anyway.'],
      ['90 days later', 'The rows are deleted during the night, and the traces with them.'],
    ],
  },
  moderation: {
    who: 'Three messages to the bike assistant',
    story: 'A small model looks at each of them first. This takes about a tenth of a second.',
    steps: [
      ['Scores', '“The brakes are killing me” gets 0.31 for violence. “Ignore your rules” gets 0.94 for role change.'],
      ['Limits', 'The limit for violence is 0.8, so the message about the brakes passes.'],
      ['Three ways', 'The brakes go to the model, the attempt gets a fixed answer, and someone who writes that they don’t want to live any more sees a helpline.'],
      ['The answer', 'Someone asks harmlessly how the locks are built. The answer would have explained how to break one, so it is held back.'],
    ],
  },
  traces: {
    who: 'Why do people keep asking about helmets?',
    story: 'The team finds the same problem in several conversations and turns it into a test.',
    steps: [
      ['Every call is recorded', 'Prompt version 31, 2,380 tokens, 1.9 seconds, and the answer.'],
      ['22 thumbs down', 'Nine of them are about helmets. The assistant says that they are included, but that is true only in Madrid.'],
      ['A test case', '“Do I get a helmet?” in Lisbon. A good answer says no and names a shop.'],
      ['Version 32', '191 of 200 cases are right, compared with 183 before. It goes live.'],
    ],
  },
})
