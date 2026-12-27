import { CASES } from './cases/modelServing'
import { evals } from './shared'
import type { Inside } from './types'

const kvCache: Inside = {
  text: 'For every token, each layer keeps a key and a value. Without them, each new token would mean reading everything again.',
  title: 'How big is it?',
  example: CASES.kvCache,
  steps: [
    ['One head', '128 numbers for the key and 128 for the value.'],
    ['One layer', '8 such heads: 2,048 numbers.'],
    ['All 80 layers', '163,840 numbers of 2 bytes, so 328 KB for each token.'],
    ['One request', '2,300 tokens take 0.75 GB, until the request ends.'],
  ],
}

export const insideModelServing: Record<string, Inside> = {
  clients: {
    text: 'Not every request is in a hurry. If the clients say which ones are, the fleet can use that.',
    title: 'Three kinds of traffic',
    example: CASES.clients,
    steps: [
      ['Chat', 'Someone is watching. The first token matters most.'],
      ['Agents', 'Many short calls in a row with a growing context. Finding the cache matters most.'],
      ['Batch jobs', 'Nobody is waiting. They fill the quiet hours and are the first to be turned away.'],
    ],
  },
  balancer: {
    text: 'Requests differ a lot in size, so counting them says little. A good balancer knows how full each replica is, and which conversations it holds.',
    title: 'Choosing a replica',
    example: CASES.balancer,
    steps: [
      ['Take the conversation id', 'Requests with the same start should land on the same replica.'],
      [
        'Score every replica',
        'A hash of the replica and the conversation. The highest score wins.',
        {
          text: 'With “hash modulo 5”, adding a sixth replica would move most conversations, and all of those caches would be lost.',
          title: 'What moves when a replica is added',
          example: CASES.rehash,
          steps: [
            ['Before', 'Five scores for each conversation. Say replica 3 has the highest.'],
            ['Add replica 6', 'The other scores stay the same, and there is one new one.'],
            ['Compare', 'Only if replica 6 scores highest does the conversation move. That is 1 in 6.'],
          ],
        },
      ],
      ['Skip busy ones', 'If the winner is 25% above the average load, take the next. Losing one cache costs less than waiting.'],
      ['Send it', 'And count it as active until it ends.'],
    ],
  },
  gpus: {
    text: 'A replica repeats one step over and over. Each step makes one token for every request in the batch.',
    title: 'One step of continuous batching',
    example: CASES.gpus,
    steps: [
      [
        'Let requests in',
        'If there is memory for the KV cache, a waiting request joins.',
        kvCache,
      ],
      [
        'Read some prompt',
        'Up to 512 tokens of a new prompt. The rest waits for the next steps.',
        {
          text: 'Reading keeps the compute units busy, while writing mostly waits for memory. Mixed in one step, they use the GPU better.',
          title: 'A 100,000-token prompt in chunks',
          example: CASES.chunks,
          steps: [
            ['In one go', 'About 4 seconds. Everyone else in the batch gets no token in that time.'],
            ['In chunks of 512', 'About 195 steps, and each of them also makes a token for everyone else.'],
            ['The price', 'Each step is a little longer, and the long prompt itself waits more.'],
          ],
        },
      ],
      ['Write one token each', 'All running requests advance by one. A bigger batch makes the step a bit slower, and far more useful.'],
      ['Let requests out', 'Finished ones leave at once and free their memory. With fixed groups, they would wait for the slowest.'],
    ],
    loop: { from: 3, to: 0, label: 'Every 28 ms' },
  },
  admission: {
    text: 'A queue that is longer than people’s patience only produces answers for people who have left.',
    title: 'Deciding at the door',
    example: CASES.admission,
    steps: [
      ['Estimate the wait', 'Tokens ahead in the queue ÷ tokens the fleet reads per second.'],
      ['Compare with the promise', 'Chat may wait 2 seconds, batch jobs a minute.'],
      ['Refuse early', 'A 429 with a retry time, in milliseconds and without using a GPU.'],
      ['Drop the expired', 'If the client has given up, remove its request before it starts.'],
    ],
  },
  prefix: {
    text: 'Requests that start with the same tokens can share the same KV cache.',
    title: 'The next turn of a conversation',
    example: CASES.prefix,
    steps: [
      ['Cut into blocks', 'The prompt is split into blocks of, say, 16 tokens. Each is known by a hash of itself and everything before it.'],
      ['Look them up', 'The first 1,500 tokens were in the last turn. Their blocks are still in memory.'],
      ['Read the rest', 'Only 500 tokens instead of 2,000.'],
      ['Make room', 'When memory is short, the block unused for longest goes first.', kvCache],
    ],
  },
  autoscaler: {
    text: 'Scaling is a race between the load and the start of a new replica. The right signal gives you a head start.',
    title: 'Which signal tells you what',
    example: CASES.autoscaler,
    steps: [
      ['GPU utilisation', 'The share of time in which anything ran. It reads 100% with a single request.'],
      ['Requests per second', 'Better, but one long prompt weighs as much as fifty short ones.'],
      ['KV cache use', 'How full the replica really is. Above 80%, requests will soon wait.'],
      ['Queue time', 'What users feel. Scale up when it grows, and scale down slowly.'],
    ],
  },
  warm: {
    text: 'Most of a cold start is moving 70 GB of weights.',
    title: 'Where 12 minutes go',
    example: CASES.warm,
    steps: [
      ['Get a machine', 'About 2 minutes, if the cloud has GPUs left. At busy times it may not.'],
      ['Pull the image', 'About 2 minutes. The engine and its libraries are several gigabytes.'],
      ['Download weights', 'About 7 minutes from object storage. A standby machine with the weights on disk skips this and the two steps before.'],
      ['Load and warm up', 'About 1 minute to fill GPU memory and run a few test prompts.'],
    ],
  },
  canary: {
    text: 'A new build can be faster and worse at the same time, so watch both.',
    title: 'Rolling out a build',
    example: CASES.canary,
    steps: [
      ['One replica', 'It takes 2% of the traffic.'],
      ['Compare', 'Speed, memory and errors against the old build, over the same hour.'],
      ['Score answers', 'Run the evals against the new replica.', evals],
      ['Widen or stop', '10%, 50%, 100%, with a pause between. A bad score stops it without a person.'],
    ],
  },
  speculative: {
    text: 'Checking five tokens takes a large model about as long as writing one. So let a small model propose them.',
    title: 'One round of guessing',
    example: CASES.speculative,
    steps: [
      ['Guess', 'A small model writes 4 tokens quickly.'],
      ['Check', 'The large model reads all 4 in one step and compares them with its own choice.'],
      ['Keep the matches', 'The first 2 agree and are kept. From the third on, the guesses are thrown away.'],
      ['Count the cost', 'On an idle GPU the wasted work is free. In a full batch, it takes time from other requests.'],
    ],
    loop: { from: 2, to: 0, label: 'Next round' },
  },
  cache: {
    text: 'An exact cache works only when the same text comes back.',
    title: 'Why the hit rate is near zero',
    example: CASES.cache,
    steps: [
      ['Hash the prompt', 'All 2,000 tokens, settings included.'],
      ['Look it up', 'A conversation contains its own history, so hardly any two are the same.'],
      ['Miss', 'The request goes to a GPU as before, a little later.'],
      ['Where it does fit', 'A fixed prompt over a fixed document, such as the summary of a popular article.'],
    ],
  },
}
