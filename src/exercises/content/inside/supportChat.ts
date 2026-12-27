import { CASES } from './cases/supportChat'
import { evals, nextToken, promptCache, queue, similarAnswers } from './shared'
import type { Inside } from './types'

export const insideSupportChat: Record<string, Inside> = {
  browser: {
    text: 'The browser keeps one connection open and adds text to the page as it arrives.',
    title: 'Showing a streamed answer',
    example: CASES.browser,
    steps: [
      ['Send the question', 'A POST with the conversation id and the text. The history stays on the server.'],
      ['Open the stream', 'The response starts at once and stays open. Each event carries a few words.'],
      ['Add the text', 'Append to the message about once per frame. Rendering every token makes long answers stutter.'],
      ['Handle the end', 'Done, cut off or cancelled. Show which one, and offer a retry if the answer is incomplete.'],
    ],
  },
  api: {
    text: 'The API is where a question becomes a prompt. What it puts in, and in which order, decides quality, speed and cost.',
    title: 'Handling one question',
    example: CASES.api,
    steps: [
      ['Check who is asking', 'Sign-in and rate limit come first, before anything that costs money.'],
      [
        'Build the prompt',
        'Instructions, then recent turns, then the new question.',
        {
          text: 'The order matters twice: for what the model pays attention to, and for what can be cached.',
          title: 'What goes into the prompt',
          example: CASES.prompt,
          steps: [
            ['Instructions', '1,800 tokens that never change: role, tone, what to refuse. First, so they can be cached.', promptCache],
            ['Earlier turns', '250 tokens for each. Keep the latest few, because older ones rarely matter.'],
            ['The question', 'Last, closest to where the model starts writing.'],
            ['Room for the answer', 'Set a maximum length, so that one answer can’t run on for pages.'],
          ],
        },
      ],
      ['Call the model', 'Pass a signal that cancels the call when the user leaves. Otherwise you pay for text nobody reads.'],
      ['Pass on the stream', 'Forward each piece as it comes, and collect them for the conversation store.'],
    ],
  },
  model: nextToken,
  limiter: {
    text: 'A token bucket allows short bursts and still holds a steady limit over time.',
    title: 'How a token bucket works',
    example: CASES.limiter,
    steps: [
      ['Give each user a bucket', 'It holds up to 60 and refills by one every minute.'],
      ['Take one per question', 'Someone can ask 10 questions in a row, if the bucket is full.'],
      ['Empty means wait', 'The answer is a 429 with the number of seconds until the next one is free.'],
      ['Share the count', 'All servers use one counter in Redis and change it in one step. With separate counters, ten servers allow ten times the limit.'],
    ],
  },
  gateway: {
    text: 'The route decides within seconds whether to keep waiting. It remembers recent failures, so that it doesn’t try a dead provider again for every user.',
    title: 'Choosing a provider for one call',
    example: CASES.gateway,
    steps: [
      ['Try the main one', 'Start a timer for the first token. Two seconds is a common limit.'],
      ['Decide on silence', 'Nothing arrived, or a 429 or 5xx came back. Cancel the call. A 400 is your own mistake, so don’t retry that.'],
      ['Try the backup', 'Same question, but a prompt that was tested on that model.'],
      [
        'Remember the failure',
        'After several failures, skip the main provider for a while.',
        {
          text: 'This is a circuit breaker. It saves users the two seconds of waiting, and gives the provider room to recover.',
          title: 'The states of a circuit breaker',
          example: CASES.breaker,
          steps: [
            ['Closed', 'Normal. Calls go through, and failures are counted.'],
            ['Open', 'Half of the last 20 calls failed. Every call goes straight to the backup for 30 seconds.'],
            ['Half open', 'One call is let through as a test. If it works, close again. If not, stay open.'],
          ],
          loop: { from: 2, to: 0, label: 'The test call works' },
        },
      ],
    ],
  },
  store: {
    text: 'The model forgets everything after each call, so this table is the only memory the conversation has.',
    title: 'What happens to a message',
    example: CASES.store,
    steps: [
      ['Save the question', 'Before calling the model, so it survives a crash.'],
      ['Load the recent turns', 'The last eight, by conversation id and time. An index on both keeps this at a few milliseconds.'],
      ['Save the answer', 'When the stream ends, also if the browser has gone. Mark it when it was cut off.'],
      ['Delete on schedule', 'After 90 days, or when the user asks. Traces and backups need the same rule.'],
    ],
  },
  moderation: {
    text: 'A small classifier gives each question a score per category, and your code decides what to do with it.',
    title: 'Screening one question',
    example: CASES.moderation,
    steps: [
      ['Score it', 'A small, fast model returns numbers for abuse, self-harm, role change and so on.'],
      ['Apply a threshold', 'Each category has its own. Lower means safer, with more honest questions blocked.'],
      ['Act', 'Let it through, answer with fixed text, or pass it to a person. For self-harm, show help and don’t just refuse.'],
      ['Check the answer too', 'Some attacks look harmless as a question. A second check on the output catches part of those.'],
    ],
  },
  traces: {
    text: 'A trace tells you what happened in one request. An eval tells you whether a change made things better.',
    title: 'From traces to evals',
    example: CASES.traces,
    steps: [
      ['Record each call', 'Prompt version, model, tokens, time and result, all under one id.'],
      ['Find the bad ones', 'Thumbs down, repeated questions, conversations that ended with a human.'],
      ['Turn them into cases', 'A real question, plus what a good answer has to contain.', evals],
      ['Gate the release', 'A pull request that changes the prompt shows its score next to the old one.'],
    ],
  },
  semantic: similarAnswers,
  queue,
}
