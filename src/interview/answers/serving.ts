import type { Answer } from '../types'

export const SERVING = {
  'feels-slow': {
    points: {
      split: 'You split the wait: time to the first token, and time for the rest of the answer.',
      trace: 'You measure real requests step by step before changing anything.',
      stream: 'Streaming lets people start reading while the answer is still being written.',
      fixes: 'You match the fix to the slow step: shorter output, less input, caching, or a smaller model.',
    },
    answer: [
      'First I would find out what “slow” means. There are two different waits: the time until the first word appears, and the time until the answer is complete. If we don’t stream the output, users feel the second one, and streaming is often the biggest improvement for the least work.',
      'Then I would look at traces of real requests, at the slow end and not just the average. A typical request has a search, maybe a reranker, a queue at the provider, reading the prompt, and writing the answer. In most RAG systems, search is a small part and the model is the largest.',
      'The fix depends on what I see. If the first token is late, I look at long prompts, prompt caching, and steps that could run in parallel. If the writing takes long, I ask for shorter answers or use a faster model, because output time grows with length. If an agent makes six calls in a row, I ask whether three would do. And I set a target, such as first word within a second, so we know when we’re done.',
    ],
    followUps: [
      {
        ask: 'The average is fine, but some users still complain. Why?',
        answer: 'An average hides the slow end. I would look at the slowest five and one percent, and check whether they share something: long documents, one region, retries, or a busy time of day.',
      },
      {
        ask: 'You need to check the answer before showing it. Can you still stream?',
        answer: 'Partly. You can check each sentence or paragraph before showing it, or stream the harmless part first. If the whole answer has to be checked, show progress and keep the answer short.',
      },
    ],
    mistakes: [
      'Switching to another model before measuring where the time goes.',
      'Optimising the vector search when it takes 50 milliseconds of a six-second request.',
    ],
    learn: 'rag-production/speed',
  },
  'doubled-bill': {
    points: {
      split: 'You split the cost into requests, tokens per request, and price per token.',
      group: 'You break it down by feature, customer, model and prompt version.',
      suspects: 'You name usual suspects: longer history, retries, agent loops, lost cache hits, a changed model.',
      prevent: 'You prevent a repeat with budgets, limits and alerts.',
    },
    answer: [
      'Cost is requests, times tokens per request, times price per token. So first I would see which of the three moved. If only the number of requests doubled, that may simply be growth, and the better number to watch is cost per user or per solved task.',
      'If tokens per request went up, I break it down by feature, customer, model and prompt version, and line it up with our releases. The usual suspects are a prompt that grew, more retrieved passages, conversations that send their whole history each turn, or an agent that loops more often than before. Retries are easy to miss as well.',
      'If the price per token moved, someone may have changed the model, or our cache hit rate collapsed. One timestamp at the top of the prompt is enough for that. Once I know the cause, the fix is often small. Then I make sure we notice earlier next time: usage logged with every call, a budget per feature, a hard limit per agent run, and an alert on daily cost.',
    ],
    followUps: [
      {
        ask: 'You have no logs per feature. What now?',
        answer: 'I start from the provider’s usage data by model, key and day to narrow it down, and compare it with our deployment history. Then I add token counts and labels to every call, because we will need them again.',
      },
      {
        ask: 'Which saving would you try first?',
        answer: 'The one without a quality risk: fix the cache, remove context nobody uses, and limit output length. Moving traffic to a smaller model comes after that, and only with an evaluation.',
      },
    ],
    mistakes: [
      'Going straight to a cheaper model without knowing what grew.',
      'Watching the total bill only, although usage is growing for good reasons.',
    ],
    learn: 'tokens/cost',
  },
  'kv-cache': {
    points: {
      what: 'It stores the keys and values of earlier tokens, so they are not calculated again for every new token.',
      without: 'Without it, each new token would mean processing the whole text again.',
      memory: 'It grows with every token, for every layer and every conversation.',
      limit: 'On a server, it often decides how many conversations fit on a GPU.',
    },
    answer: [
      'When a model writes a token, that token’s query is compared with the keys of all earlier tokens, and their values are mixed. The keys and values of the earlier tokens don’t change. So instead of calculating them again for each new token, the server keeps them in memory. That’s the KV cache.',
      'It splits the work into two phases. First the model reads the prompt in one go and fills the cache. Then it writes, one token at a time, and each step only calculates the newest token and looks at the cache.',
      'The cost is memory. For each token you store a key and a value, in every layer, for every key-value head. For large models with long prompts that adds up to gigabytes per conversation. So the KV cache, not the computation, is often what limits how many users share a GPU. That’s why models share key-value heads between query heads, why servers manage the cache in small blocks, and why some store it at lower precision.',
    ],
    followUps: [
      {
        ask: 'How would you estimate its size?',
        answer: 'Two, for key and value, times layers, times key-value heads, times the size of a head, times bytes per number, times tokens. All of those are in the model’s configuration file.',
      },
      {
        ask: 'How does it relate to prompt caching?',
        answer: 'Prompt caching keeps this cache after a request ends. If the next request starts with exactly the same tokens, the server reuses it and skips reading that part.',
      },
    ],
    mistakes: [
      'Confusing it with a cache of finished answers.',
      'Presenting it as a pure gain, without the memory it takes.',
    ],
    learn: 'attention/cache',
  },
  'prompt-cache': {
    points: {
      prefix: 'The server reuses its work for a prompt that starts with exactly the same tokens.',
      order: 'So stable content goes first, and what changes goes last.',
      breaks: 'One early difference, such as a date or a reordered tool, loses everything after it.',
      gain: 'Cached input is cheaper and faster to start, but it expires. So you watch the hit rate.',
    },
    answer: [
      'When a model reads a prompt, it builds up internal state for every token. If the next request starts with the same tokens, the provider can reuse that state instead of calculating it again. Cached input costs less than normal input, and the first word arrives sooner.',
      'The catch is that it only works from the start up to the first difference, because each token’s state depends on everything before it. That changes how I arrange a prompt. Tool definitions and system instructions come first, then long documents, then the conversation, and the new question at the end. I only add to the end and never edit earlier messages.',
      'It’s easy to break. A timestamp in the first line, a user name in the system prompt, or tools listed in a random order will each destroy it. Caches also expire, on some services after a few minutes without use, and some charge extra for writing. So I log cached and uncached tokens per request and treat a drop in the hit rate as a bug.',
    ],
    followUps: [
      {
        ask: 'The agent needs the current time. Where do you put it?',
        answer: 'In the latest message, or behind a tool. Anywhere near the start, it would change the prefix with every request.',
      },
      {
        ask: 'How does this affect shortening a long conversation?',
        answer: 'Rewriting the history breaks the cache from that point on. So I shorten rarely and by a lot at once, instead of trimming a little on every turn.',
      },
    ],
    mistakes: [
      'Thinking that it returns a stored answer. The model still writes a new one.',
      'Expecting a cached paragraph in the middle to be reused when the text before it changed.',
    ],
    learn: 'context-window/caching',
  },
  'quantised-model': {
    points: {
      what: 'The weights are stored with fewer bits, for example 4 instead of 16.',
      gain: 'It needs less memory, and it is often faster, because less data has to be moved.',
      loss: 'Quality drops a little or a lot, depending on the bits, the method and the task.',
      test: 'You measure it on your own task before you use it.',
    },
    answer: [
      'A model is a big file of numbers, and quantising means storing those numbers with fewer bits. A 70-billion-parameter model takes about 140 gigabytes at 16 bits, and about 35 at 4 bits. That can be the difference between several GPUs and one.',
      'It’s often faster too. When a model writes, the bottleneck is usually reading the weights from memory for each token, not the arithmetic. Smaller weights mean less to read. The number formats still have to suit the hardware to get that benefit.',
      'The price is rounding error. At 8 bits the loss is usually small. At 4 bits, good methods keep most of the quality, for example by treating the most sensitive values separately. Below that it often gets visibly worse. Averages can hide the damage, so I would run my own evaluation at both precisions, and look closely at long outputs, reasoning and less common languages. And I would remember that this shrinks the weights. The memory for each conversation, the KV cache, is a separate question.',
    ],
    followUps: [
      {
        ask: 'Would you pick a large model at 4 bits or a smaller one at 16?',
        answer: 'If both need the same memory, the larger one at 4 bits is often better. I would still test both, because the smaller one does less work per token and the task may not need the larger one.',
      },
      {
        ask: 'Can you quantise vectors in a search index as well?',
        answer: 'Yes, with the same trade. You store rounded vectors, search them quickly, and then compare the best candidates again using the full vectors.',
      },
    ],
    mistakes: [
      'Saying that quality is unaffected, without having measured it.',
      'Mixing it up with distillation, which trains a separate, smaller model.',
    ],
    learn: 'what-is-an-llm/file',
  },
  'small-first': {
    points: {
      when: 'It fits when many requests are easy and you can tell the easy ones apart.',
      check: 'You need a signal for “not good enough”: a check in code, a rule, or a tested classifier.',
      cost: 'You count everything: failed attempts are paid twice and take longer.',
      measure: 'You compare quality and total cost with sending everything to the large model.',
    },
    answer: [
      'It’s worth it when a large share of the traffic is easy, and when I can tell cheaply whether the small model did well. Invoice reading is a good example. A small model extracts the fields, code checks whether the lines add up, and only the failures go to a large model.',
      'There are two ways to do it. In a cascade, the small model goes first and a check decides whether to escalate. With a router, something decides up front, such as a rule or a small classifier. A cascade needs a trustworthy check. A router needs to recognise hard requests before anyone has tried them, which is difficult.',
      'I do the arithmetic before building it. If the small model costs a tenth and 30 percent get escalated, I pay 0.1 for all of them plus 0.3 for the escalated ones, so 40 percent of the original cost. But those 30 percent wait for two calls. And the real risk is an error that the check can’t see, because it never gets escalated. So I sample accepted answers and have them reviewed.',
    ],
    followUps: [
      {
        ask: 'Can the small model decide by itself that it is unsure?',
        answer: 'It can be one signal, but it is often confident when it is wrong. I would test how well that signal separates right from wrong on labelled examples before relying on it.',
      },
      {
        ask: 'When is it not worth it?',
        answer: 'At low volume, when most requests are hard, or when mistakes are expensive and hard to detect. Two models also mean two prompts to test and maintain.',
      },
    ],
    mistakes: [
      'Calculating the saving without the cost of the failed first attempts.',
      'Escalating only when the format is invalid, so that plausible mistakes pass.',
    ],
    learn: 'design/invoice-pipeline',
  },
  batching: {
    points: {
      why: 'Requests share each pass over the weights, so a GPU does far more useful work.',
      continuous: 'Finished requests leave and new ones join after every token, instead of waiting for the group.',
      tradeoff: 'A larger batch gives more total output, but each user’s text comes more slowly.',
      limits: 'Memory for the KV cache and long prompts limit how far you can go.',
    },
    answer: [
      'To write one token, a GPU has to read all the weights from memory. Doing that for a single request wastes most of its ability to calculate. If 30 requests share the pass, you get 30 tokens for not much more time.',
      'The simple way is to collect a group, run it, and start the next one when it’s done. But answers have different lengths, so the short ones finish and their places stay empty until the longest is done. Continuous batching decides again after every token: whoever is finished leaves, and a waiting request takes the place at once.',
      'The trade-off is between total throughput and the speed each user sees. With a larger batch, every step takes a bit longer, so everyone’s text slows down. There’s also a hard limit, because each conversation needs memory for its KV cache. And a long new prompt can hold up everybody else while it’s being read, which is why servers cut prompts into pieces and mix them in. So I set targets for the time to the first token and the time per token, and then raise the batch size until I’m close to them.',
    ],
    followUps: [
      {
        ask: 'Would you set this up the same way for a nightly batch job?',
        answer: 'No. Nobody is watching the text appear, so I would go for the highest total throughput with large batches, and accept slow single requests.',
      },
      {
        ask: 'What happens when more requests arrive than you can handle?',
        answer: 'The queue grows and everyone waits longer. I would limit the queue, reject or delay low-priority work early, and scale on queue length, because GPU usage looks high even when things are fine.',
      },
    ],
    mistakes: [
      'Quoting tokens per second without saying whether it is per user or in total.',
      'Forgetting memory and treating batch size as a free setting.',
    ],
    learn: 'design/model-serving',
  },
  speculative: {
    points: {
      draft: 'A small, fast draft proposes several tokens ahead.',
      verify: 'The large model checks all of them in one pass, and keeps them up to the first rejection.',
      same: 'The acceptance rule keeps the large model’s output distribution, so quality does not change.',
      when: 'It helps when drafts are often accepted and the GPU has capacity to spare.',
    },
    answer: [
      'Writing is slow because the large model runs once per token, and most of that time goes into reading weights from memory. But checking several tokens in one pass takes hardly longer than producing one. Speculative decoding uses that gap.',
      'A small draft model guesses, say, the next four tokens. The large model then processes all four at once and sees what it would have predicted at each position. It keeps the guesses up to the first one it rejects, and replaces that one with its own token. So each pass gives at least one token, and up to five when all four are right.',
      'The result has the same quality because the acceptance rule is built so that the output follows the large model’s probabilities exactly. With greedy decoding, that means the same text, apart from rounding. How much it helps depends on how often the draft is right. Predictable text such as code or a summary that quotes its source gains a lot. On a server with large batches the GPU is already busy, so rejected guesses take capacity from other users, and the gain can disappear.',
    ],
    followUps: [
      {
        ask: 'Do you always need a second model for the draft?',
        answer: 'No. You can add small prediction heads to the large model, or copy likely continuations from the prompt. Copying works well when the output repeats much of the input, as in code edits.',
      },
      {
        ask: 'What would you measure before turning it on?',
        answer: 'The acceptance rate on our own traffic, the time per token at our real load, and total throughput. A benchmark with one user at a time would look too good.',
      },
    ],
    mistakes: [
      'Saying that it trades quality for speed. With the standard acceptance rule it does not.',
      'Expecting the same gain on a fully loaded server as in a test with one user.',
    ],
    learn: 'design/model-serving',
  },
} satisfies Record<string, Answer>
