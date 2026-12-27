import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: a language-learning app runs its own model on five replicas. */
export const CASES = cases({
  kvCache: {
    who: 'Yuki practises ordering in a café',
    story: 'The conversation has 1,200 tokens by now. How much memory does it need?',
    steps: [
      ['The word “coffee”', 'In one head, 256 numbers are stored for it.'],
      ['Eight times that', '2,048 numbers, and this is only the first layer.'],
      ['All 80 layers', '328 KB for a single word. That is as much as a small photo.'],
      ['The conversation', '1,200 tokens take 0.39 GB. When Yuki closes the app, the memory is free again.'],
    ],
  },
  clients: {
    who: 'Who uses the language app’s model?',
    story: 'It is 7 p.m., the busiest hour of the day.',
    steps: [
      ['Yuki', 'Practises ordering in a café. After two seconds without a reply, it no longer feels like a conversation.'],
      ['The lesson planner', 'It makes a plan for next week in 14 short calls. Each one begins like the one before.'],
      ['The word lists', '40,000 example sentences are to be written by tomorrow morning. They can wait until midnight.'],
    ],
  },
  balancer: {
    who: 'Where should Yuki’s next sentence go?',
    story: 'Five replicas are running. The first part of the conversation is in the memory of replica 3.',
    steps: [
      ['Conversation y-812', 'The number has been the same since the first sentence.'],
      ['Replica 3 wins', 'The five scores are 0.31, 0.64, 0.92, 0.18 and 0.55. For y-812 they are always the same.'],
      ['Is it overloaded?', 'It has 21 active requests, and the average is 19. That is fine, so Yuki can stay.'],
      ['Off to replica 3', 'It counts 22 requests now, and it already knows the café.'],
    ],
  },
  rehash: {
    who: 'A sixth replica starts at 7 p.m.',
    story: '600 conversations are running. How many of them have to move?',
    steps: [
      ['Yuki is on replica 3', 'With a score of 0.92.'],
      ['Replica 6 joins', 'For Yuki’s conversation it scores 0.47.'],
      ['Yuki stays', '0.92 is still the highest. About 100 of the 600 conversations move, because replica 6 wins there.'],
    ],
  },
  gpus: {
    who: 'Replica 3 calculates one step',
    story: 'It is working on 22 conversations, and Yuki’s sentence has just arrived.',
    steps: [
      ['Number 23 may join', 'There is still 11 GB free, and Yuki needs 0.4.'],
      ['Yuki’s new sentence', '30 tokens. The rest of the conversation is still in memory.'],
      ['23 words', 'Everyone gets one. For Yuki it is “Would”, for someone else “très”.'],
      ['One leaves', 'Pedro’s answer is complete. His place is free in the next step, 28 milliseconds later.'],
    ],
  },
  chunks: {
    who: 'Somebody pastes a whole novel',
    story: '“Please explain the difficult words.” The novel has 100,000 tokens, and 22 others are using the same replica.',
    steps: [
      ['All at once', 'Yuki’s answer stops in the middle of a word for four seconds.'],
      ['In 195 pieces', 'Between any two pieces, Yuki gets the next word. It does not stop.'],
      ['Who pays for it?', 'The reader with the novel, who waits about a second and a half longer for the first explanation.'],
    ],
  },
  admission: {
    who: 'A TV programme mentions the app',
    story: 'At 20:15, five times as many people as usual open it.',
    steps: [
      ['2.6 seconds', '130,000 tokens are waiting, and the fleet reads 50,000 a second.'],
      ['Too long for chat', 'The promise is 2 seconds. A batch job could still be accepted.'],
      ['“A lot is going on right now”', 'The app shows this at once, and tries again by itself after ten seconds.'],
      ['Gone', 'Tom has closed the app. His sentence is taken out of the queue before a GPU reads it.'],
    ],
  },
  prefix: {
    who: 'Yuki’s seventh sentence',
    story: '“And a glass of water, please.” The prompt now has 2,000 tokens.',
    steps: [
      ['125 blocks', 'Each has 16 tokens. The first ones contain the rules of the café exercise.'],
      ['93 are known', 'They come from the sixth sentence, and the first 40 of them from anyone who does the café exercise.'],
      ['Only the rest is read', 'About 500 tokens instead of 2,000. The answer begins after 0.2 seconds instead of 0.6.'],
      ['Pedro’s blocks go', 'He stopped practising an hour ago, and somebody else needs the memory.'],
    ],
  },
  autoscaler: {
    who: 'Which display would have warned of the TV programme?',
    story: 'The team looks at the four curves from that evening.',
    steps: [
      ['100% all day', 'Even at 4 a.m., with a single learner. This curve said nothing.'],
      ['From 40 to 200', 'It rose, but it had also risen at noon, with short sentences that did no harm.'],
      ['85% at 20:14', 'One minute before the first people had to wait. This would have been a good warning.'],
      ['From 0.2 to 2.6 seconds', 'This is what people felt. The team now starts new replicas at 0.5 seconds.'],
    ],
  },
  warm: {
    who: 'A sixth replica for the TV evening',
    story: 'It was ordered at 20:15 and was ready at 20:27. By then the programme was over.',
    steps: [
      ['20:15 to 20:17', 'The cloud finds a machine with free GPUs.'],
      ['20:17 to 20:19', 'It downloads the software.'],
      ['20:19 to 20:26', '70 GB of weights. A standby machine would have had them on its disk already.'],
      ['20:26 to 20:27', 'The weights move into the GPU, and three test sentences are answered.'],
    ],
  },
  canary: {
    who: 'A new version of the engine',
    story: 'It promises 20% more speed. But does it still speak good French?',
    steps: [
      ['Replica 5 gets it', 'Two in every hundred learners now talk to the new version.'],
      ['18% faster', 'It also needs less memory. There are no more errors than before.'],
      ['The language test', '300 exercises. In French, 91 of 100 are right instead of 96: some accents are missing.'],
      ['Stopped', 'Replica 5 gets the old version back automatically. 98 in 100 learners never noticed.'],
    ],
  },
  speculative: {
    who: 'Two models write one sentence',
    story: '“I would like a cup of…” The small one guesses, and the large one checks.',
    steps: [
      ['The small one', 'It suggests: “coffee”, “with”, “sugar”, “please”.'],
      ['The large one checks', 'It reads all four at once, in the time it needs for one word.'],
      ['Two are right', '“coffee” and “with”. In place of “sugar” it wants “milk”, so the last two are dropped.'],
      ['Worth it at night', 'At 4 a.m. this makes answers almost twice as fast. At 7 p.m. it takes time from the other 22 conversations.'],
    ],
  },
  cache: {
    who: 'Two learners order coffee',
    story: 'Yuki and Pedro do the same exercise. Can Pedro get Yuki’s answer?',
    steps: [
      ['The whole text counts', 'Rules, all earlier sentences and settings together give one fingerprint.'],
      ['Not found', 'Yuki wrote “A coffee, please”, and Pedro “a coffee please”. This is enough for a different one.'],
      ['Off to the GPU', 'Looking it up took 3 milliseconds and changed nothing.'],
      ['The word of the day', 'Its explanation is the same for all 200,000 learners. Here the store helps every time after the first.'],
    ],
  },
})
