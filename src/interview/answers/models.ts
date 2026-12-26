import type { Answer } from '../types'

export const MODELS = {
  'next-token': {
    points: {
      predict: 'It predicts the next token: a probability for every token it knows.',
      loop: 'One token is picked, added to the text, and the model runs again.',
      weights: 'What it knows comes from training and sits in its weights. It does not look anything up.',
      consequence: 'You name a consequence, such as fluent text that is wrong.',
    },
    answer: [
      'A language model does one thing: it takes the text so far and gives every possible next token a probability. Ordinary code picks one of them, adds it to the text, and calls the model again. A reply is that loop, repeated until the model produces a token that means “I am done”, or until we cut it off.',
      'Everything it seems to know comes from training, where it adjusted billions of numbers to get better at this prediction. At answer time it doesn’t search a database. It continues the text in the most fitting way.',
      'That explains a lot of its behaviour. It writes fluently whether or not the content is true. It can only use what is in its weights or in the prompt. And it writes one token after the other, so a long answer takes longer than a short one.',
    ],
    followUps: [
      {
        ask: 'If it only predicts text, why does it follow instructions?',
        answer: 'Because it was trained further on conversations in which an assistant does what it is asked. After that, the most likely continuation of a question is a helpful answer.',
      },
      {
        ask: 'Why can the same prompt give two different answers?',
        answer: 'The next token is usually drawn at random, weighted by probability. One different token early on changes everything after it. Even without random draws, small rounding differences on shared servers can have that effect.',
      },
    ],
    mistakes: [
      'Saying that it “looks up” or “searches” for the answer. It does that only if you give it a search tool.',
      'Stopping at “it predicts the next word”, without saying what follows from that for a product.',
    ],
    learn: 'what-is-an-llm/next-token',
  },
  'token-basics': {
    points: {
      what: 'A token is a piece of text from a fixed vocabulary: a word, part of a word, or punctuation.',
      units: 'Prices, context limits and speed are all counted in tokens.',
      output: 'Output tokens cost more than input tokens and decide most of the waiting time.',
      quirks: 'Tokens hide spelling, so models can miscount letters or digits.',
    },
    answer: [
      'A token is the unit a model reads and writes. Before the model runs, a tokenizer cuts the text into pieces from a fixed list. Common English words are often one token, and rare words are split into several.',
      'As an engineer I care because everything is measured in tokens. I pay per token, and output usually costs several times more than input. The context window is a number of tokens. And since the model writes one token at a time, the length of the output mostly decides how long a user waits.',
      'Tokens also explain some odd failures. The model sees token numbers, not letters, so counting the letters in a word or handling long digit strings is harder for it than you would expect. And text in some languages needs more tokens for the same meaning, which makes it slower and more expensive.',
    ],
    followUps: [
      {
        ask: 'How would you estimate the cost of a feature before building it?',
        answer: 'I would run typical prompts through the provider’s token counter, multiply input and output tokens by their separate prices, and multiply by the expected number of requests. For a chat I would include that every turn sends the earlier messages again.',
      },
      {
        ask: 'Do two models count the same text the same way?',
        answer: 'No. Each model family has its own tokenizer, so the same text can have a different number of tokens. Budgets and chunk sizes should be measured with the tokenizer of the model you use.',
      },
    ],
    mistakes: [
      'Treating a token as a word. A budget based on that is wrong, most of all for code and for other languages.',
      'Quoting one price per token, although input, cached input and output are priced separately.',
    ],
    learn: 'tokens/cost',
  },
  temperature: {
    points: {
      scores: 'The model gives scores, and temperature changes how strongly the best ones are favoured.',
      effect: 'Low makes likely tokens more likely. High gives unlikely ones a chance.',
      zero: 'Zero always takes the top token. It suits extraction, classification and similar tasks.',
      limits: 'Zero makes an answer neither correct nor fully repeatable.',
    },
    answer: [
      'The model produces a score for every token. Before those scores become probabilities, they are divided by the temperature. A low temperature stretches the differences, so the likely tokens win nearly every time. A high one flattens them, so less likely tokens get picked more often.',
      'I set it to zero, or close to it, when there is one right result: extracting fields, classifying, or producing a structured call. For brainstorming or varied text I leave it higher.',
      'Two things are easy to get wrong. Zero doesn’t make the answer true, because the most likely token can still be wrong. And it doesn’t guarantee identical output, because servers process requests in batches and tiny rounding differences can flip a close decision. Some reasoning models don’t let you set it at all, so I check the documentation first.',
    ],
    followUps: [
      {
        ask: 'How is top-p different from temperature?',
        answer: 'Temperature changes the shape of the whole distribution. Top-p cuts it off: it keeps the smallest set of tokens whose probabilities add up to p, and draws only from those. I would change one of them at a time.',
      },
      {
        ask: 'You need the same result every time. What do you do?',
        answer: 'I store the result and reuse it for the same input. If the output only has to be valid, not identical, I check it with code. I don’t build on the model repeating itself.',
      },
    ],
    mistakes: [
      'Calling temperature “creativity” without saying what it does to the probabilities.',
      'Claiming that temperature zero prevents hallucinations.',
    ],
    learn: 'sampling/temperature',
  },
  hallucination: {
    points: {
      cause: 'It produces likely text, and likely is not the same as true.',
      signal: 'A made-up fact is written as confidently as a real one.',
      ground: 'Give it the facts: retrieval, tools, and permission to say “I don’t know”.',
      check: 'Check the result: citations, validation in code, or a person when it matters.',
    },
    answer: [
      'A model is trained to continue text plausibly. A correct fact and an invented one come out of the same process, so there is nothing in the wording that gives the invented one away. It happens most with rare details, recent events and private information, because training covered those badly or not at all.',
      'I can’t remove it, so I design around it. First I give the model what it needs: the relevant documents in the prompt, or a tool that fetches live data. I also tell it what to do when the answer is missing, because otherwise it tends to fill the gap.',
      'Then I check. I ask for citations and verify that the quoted passage exists. I let code do the arithmetic and validate identifiers against a database. For anything with real consequences, a person confirms it. And I keep a test set with questions that have no answer, to see how often it declines.',
    ],
    followUps: [
      {
        ask: 'Does RAG solve hallucination?',
        answer: 'It reduces it, but doesn’t solve it. Search can return the wrong passage, and the model can still misread or add to a right one. You have to measure both steps.',
      },
      {
        ask: 'Can you ask the model how confident it is?',
        answer: 'You can, but what it writes is another prediction, so I would not rely on it without testing. Comparing several independent answers, or checking a claim against its source, is stronger evidence.',
      },
    ],
    mistakes: [
      'Calling it a bug that the next model version will fix.',
      'Offering only “write a better prompt” as the solution.',
    ],
    learn: 'llm-limits/hallucination',
  },
  'embedding-basics': {
    points: {
      what: 'An embedding is a list of numbers that stands for the meaning of a text.',
      near: 'Texts with similar meaning get vectors that point in similar directions.',
      compare: 'You compare them with cosine similarity, or a dot product if they are normalised.',
      limit: 'You name a limit: exact codes and names, negation, or mixing two embedding models.',
    },
    answer: [
      'An embedding is a list of numbers, often several hundred to a few thousand, that a model produces for a piece of text. The model was trained so that texts with similar meaning end up close together. “How do I reset my password” lands near “I can’t log in”, although they share hardly any words.',
      'To compare two, I usually take the cosine similarity, which measures the angle between them. One means the same direction, and zero means unrelated. If the vectors are normalised to length one, a plain dot product gives the same result and is faster.',
      'The main use is search: embed the documents in advance, embed the question, and find the closest vectors. There are limits, though. An embedding is weak on exact things such as error codes or product numbers. And I can only compare vectors from the same model, so changing the model means embedding everything again.',
    ],
    followUps: [
      {
        ask: 'What similarity score counts as a match?',
        answer: 'There is no universal number, because each model spreads its scores differently. I would take real questions with known answers, look at the scores of right and wrong passages, and set the threshold from that.',
      },
      {
        ask: 'How is this different from the embeddings inside a language model?',
        answer: 'Inside the model, each token starts as one row of a table, and the layers then mix in the context. A search embedding summarises a whole passage in one vector, and its model was trained for comparison.',
      },
    ],
    mistakes: [
      'Expecting vector search to find an exact order number or error code.',
      'Comparing vectors that came from two different embedding models.',
    ],
    learn: 'embeddings/similarity',
  },
  'self-attention': {
    points: {
      why: 'It lets each token collect information from the other tokens it can see.',
      qkv: 'Each token gets a query, a key and a value: what it looks for, what it offers, and what it passes on.',
      weights: 'Query and key give a score, softmax turns the scores into shares, and the values are mixed by those shares.',
      mask: 'In a text generator, a token may look only at itself and what came before.',
    },
    answer: [
      'The meaning of a word depends on the words around it. Attention is the step where tokens exchange that information. Take “the animal didn’t cross the street because it was tired”. For the model to handle “it”, that token has to pull in information from “animal”.',
      'Each token is turned into three vectors. The query says what this token is looking for. The key says what a token has to offer. The value is the information it hands over. You compare a token’s query with every key by dot product, scale the scores, and use softmax to turn them into shares that add up to one. The new vector for the token is the mix of all values, weighted by those shares.',
      'Two more details. A model that writes text hides the future, so each token only sees itself and earlier ones. And it runs many of these heads side by side, so that they can pick up different relationships. The price is that every token is compared with every earlier one, so the work grows with the square of the length.',
    ],
    followUps: [
      {
        ask: 'Why divide the scores by the square root of the dimension?',
        answer: 'Dot products grow with the number of dimensions. Without scaling, softmax would give nearly everything to one token, and the gradients during training would almost vanish.',
      },
      {
        ask: 'What does the rest of a transformer layer do?',
        answer: 'After attention, a feed-forward network processes each token on its own. Both parts add their result to the vector that came in, which is called the residual connection.',
      },
    ],
    mistakes: [
      'Reciting the formula without saying what a query, a key and a value are for.',
      'Treating attention weights as an explanation of why the model gave an answer.',
    ],
    learn: 'attention/projections',
  },
  'training-stages': {
    points: {
      pretraining: 'Pretraining: predict the next token over a huge collection of text. Most knowledge comes from here.',
      instructions: 'Instruction tuning: train on example conversations, so that it answers instead of continuing.',
      preferences: 'Preference tuning: people or models compare answers, and the preferred kind becomes more likely.',
      reasoning: 'Reinforcement learning on tasks with checkable answers improves reasoning.',
    },
    answer: [
      'It happens in stages. In pretraining, the model reads trillions of tokens of web pages, books and code, and learns to predict the next one. For each mistake, all the weights move slightly in the direction that would have made the right token more likely. This is by far the most expensive stage, and it gives the model nearly everything it knows. But the result only continues text. Ask it a question, and it may reply with more questions.',
      'Then comes instruction tuning. The same training continues on example conversations, so the model learns the form of an answer. After that, preference tuning: it’s hard to write a perfect answer but easy to say which of two is better, so those comparisons are used to push the model towards the preferred style.',
      'Newer models add reinforcement learning on problems that can be checked, such as maths or code with tests. The model tries many times, and what led to a correct result is reinforced. That’s where much of the reasoning ability comes from.',
    ],
    followUps: [
      {
        ask: 'Which stage would you repeat to teach the model your company’s facts?',
        answer: 'Usually none of them. Facts change and need sources, so I would retrieve them at answer time. Fine-tuning is better at teaching behaviour, such as a format or a tone.',
      },
      {
        ask: 'What can go wrong with preference tuning?',
        answer: 'The model learns what people rate highly, which is not always what is true. It can become too agreeable or too wordy, because raters tend to like that.',
      },
    ],
    mistakes: [
      'Saying that the model learns from your chats while you use it. Its weights stay fixed when it answers.',
      'Skipping from pretraining straight to a chat assistant.',
    ],
    learn: 'training/instructions',
  },
  'rag-or-tuning': {
    points: {
      question: 'You ask what is missing: information or behaviour.',
      rag: 'RAG for facts that are private, change often, need a source, or differ by user.',
      tuning: 'Fine-tuning for consistent style, format or a narrow skill that prompting cannot reach.',
      order: 'You try prompting first and measure each step before taking the next one.',
    },
    answer: [
      'I ask what the model is missing. If it lacks information, I give it information, and that’s RAG. If it has everything it needs and still doesn’t behave the way I want, fine-tuning is worth considering.',
      'RAG fits facts that are private or change often. I can update a document without training anything, show the source, and respect who may read what. Fine-tuning can’t do those things: a fact baked into the weights can’t be cited, removed or restricted to one user, and it may not be recalled reliably.',
      'Fine-tuning fits behaviour: always this format, this tone, this way of classifying. It also lets a small model do a narrow task that would otherwise need a large one. In practice I start with a good prompt and a few examples, because that takes hours, not weeks. Then I add RAG if knowledge is missing. I fine-tune last, and only with a test set that shows the earlier steps weren’t enough. The two also combine well.',
    ],
    followUps: [
      {
        ask: 'What does fine-tuning cost beyond the training run?',
        answer: 'Collecting and cleaning examples, building an evaluation, and doing it again when the base model is replaced. The training run itself is often the small part.',
      },
      {
        ask: 'All your documents fit in 50 pages. Do you still need RAG?',
        answer: 'Probably not. If everyone may read all of it, I would put the documents in the prompt and use prompt caching. That is simpler, and search cannot miss anything.',
      },
    ],
    mistakes: [
      'Proposing fine-tuning to teach the model facts that change.',
      'Presenting it as one or the other, with no mention of trying a better prompt first.',
    ],
    learn: 'fine-tuning/choose',
  },
  'reliable-json': {
    points: {
      feature: 'Use the API’s structured output with a schema, not only a request in the prompt.',
      how: 'It works by blocking tokens that would break the schema.',
      content: 'Valid JSON can still hold wrong values, so validate the content in code.',
      failure: 'Plan for failures: cut-off output, refusals, a limited retry, and a place for the rest.',
    },
    answer: [
      'I wouldn’t rely on asking nicely in the prompt. Most providers have a structured output feature that takes a schema. While the model writes, any token that would break the schema is ruled out, so the shape is right by construction. If I’m running an open model, a constrained decoding library does the same.',
      'That only guarantees the shape. The amount can still be wrong and the date invented. So I validate in code: do the line items add up, does the customer exist, is the date plausible? I also give the schema a way to say “not found”. With a required field and no way out, the model will fill in something.',
      'And I handle the ways it still fails. The output can be cut off at the token limit, so I check why it stopped. The model can refuse. If validation fails, I send the error back once or twice, and after that the item goes to a person or an error queue. I track that failure rate, because a jump usually means that something upstream changed.',
    ],
    followUps: [
      {
        ask: 'Can a strict schema make answers worse?',
        answer: 'It can, if the model has to give its verdict before it has worked anything out. I let it reason first, or put an explanation field before the result field, and test both versions.',
      },
      {
        ask: 'How would you design the schema itself?',
        answer: 'Small and flat, with clear field names and descriptions, fixed lists for categories, and an explicit value for “unknown”. The model reads the names, so they are part of the prompt.',
      },
    ],
    mistakes: [
      'Cleaning up almost-valid JSON with regular expressions as the main plan.',
      'Assuming that output which matches the schema is correct.',
    ],
    learn: 'prompting/structure',
  },
  'long-context': {
    points: {
      quality: 'Accuracy drops as the prompt grows, most of all with similar but wrong passages.',
      cost: 'You pay for all input on every request, and the user waits longer.',
      access: 'It does not solve freshness, permissions or citations.',
      fits: 'It is still right for a small, stable, shared set of documents, with caching.',
    },
    answer: [
      'The limit says what the model accepts, not what it uses well. Models get less reliable as the prompt grows. They can miss a detail in the middle, and passages that look relevant but aren’t do real damage. So a short prompt with the right content often beats a long one that contains everything.',
      'Then there is cost. I pay for the input on every request, and a million tokens takes a while to read before the first word comes out. In a chat or an agent loop the whole context is sent again each turn. Caching lowers that cost, but doesn’t make it free.',
      'And size doesn’t help with permissions or freshness. I still have to decide what this user may see and which version is current. That said, long context is useful. For one contract, or a handbook that everybody may read, I would put it all in with caching and skip the retrieval system. I decide by testing both on real questions.',
    ],
    followUps: [
      {
        ask: 'How would you test whether long context works for your case?',
        answer: 'I would take real questions, place the answer at different positions among realistic distracting documents, and measure accuracy, delay and cost as the length grows. Finding one odd sentence in unrelated text is too easy a test.',
      },
      {
        ask: 'Where in a long prompt do you put the important parts?',
        answer: 'Stable documents go first, so that they can be cached. The question and the key instructions go at the end, close to where the model starts writing.',
      },
    ],
    mistakes: [
      'Saying that long context has made RAG obsolete, or that it is useless.',
      'Forgetting that every turn of a conversation pays for the whole context again.',
    ],
    learn: 'context-window/focus',
  },
  'lora-basics': {
    points: {
      frozen: 'The original weights stay frozen.',
      matrices: 'Two thin matrices are trained, and their product is added to a weight matrix.',
      numbers: 'It trains roughly one percent of the parameters or fewer, so it needs far less memory.',
      serving: 'Adapters are small files. One base model can serve many of them, or you can merge one in.',
    },
    answer: [
      'Full fine-tuning updates every weight, so you need memory for the weights, their gradients and the optimiser’s state. LoRA freezes the original weights and learns a small correction instead.',
      'The idea is that the change you need is simple compared with the full matrix, so it can be written as the product of two thin matrices. Take a weight matrix of 4,096 by 4,096, which is about 17 million numbers. With rank 16, you train one matrix of 4,096 by 16 and one of 16 by 4,096. That’s about 131,000 numbers, less than one percent. Their product has the full size and is added to the frozen weights.',
      'This has a nice effect on operations. An adapter is a small file, so I can keep one base model in memory and load a different adapter per customer or task. Or I merge it into the weights and serve it like a normal model. The main choices are the rank, which layers get an adapter, and the learning rate. If the task is far from what the base model can do, a low rank may not be enough.',
    ],
    followUps: [
      {
        ask: 'What does QLoRA add?',
        answer: 'It stores the frozen base model in 4 bits while training the adapters at higher precision. The base takes about a quarter of the memory it needs at 16 bits, so larger models fit on one GPU.',
      },
      {
        ask: 'How do you notice that it is overfitting?',
        answer: 'The loss on the training examples keeps falling while the score on held-back examples gets worse. I stop there, and check quality on the real task as well as the loss.',
      },
    ],
    mistakes: [
      'Saying that LoRA makes the model smaller. The base model stays the same size, and the adapter is added to it.',
      'Talking only about the method. The quality of the examples usually decides the result.',
    ],
    learn: 'fine-tuning/lora',
  },
  positions: {
    points: {
      blind: 'Attention compares contents only, so by itself it does not know the order of the tokens.',
      rotate: 'Rotary encoding turns each query and key by an angle that depends on its position.',
      relative: 'The score then depends on the distance between two tokens, not on where they stand.',
      speeds: 'Pairs of dimensions turn at different speeds, so both near and far distances can be told apart.',
    },
    answer: [
      'Attention scores come from dot products between queries and keys. Those depend on what the tokens are, not on where they are. Without extra information, “dog bites man” and “man bites dog” look like the same set of words. So position has to be added.',
      'Early transformers added a position vector to each token at the input. Most current models use rotary encoding. It splits each query and key into pairs of numbers, treats every pair as an arrow in a plane, and turns it by an angle proportional to the position. Values are not rotated.',
      'The useful property is what happens in the dot product: if both arrows are turned, only the difference between the angles matters. So the score depends on how far apart two tokens are. Different pairs turn at different speeds. Fast ones separate neighbours, and slow ones separate tokens that are far apart. It adds no trained parameters. To go beyond the trained length, people often rescale the angles, usually with some more training.',
    ],
    followUps: [
      {
        ask: 'Why not simply number the positions and add that?',
        answer: 'With one learned vector per position, the model has nothing for positions it never saw in training. It also has to learn by itself that positions 5 and 7 relate like positions 105 and 107.',
      },
      {
        ask: 'Does the causal mask not already give it the order?',
        answer: 'Only a little. The mask says which tokens came before, so later tokens see more of them. It does not say how far back each one stands.',
      },
    ],
    mistakes: [
      'Saying that rotary encoding is added to the token embeddings. It is applied to queries and keys inside each layer.',
      'Claiming that it lets a model handle any length without further work.',
    ],
    learn: 'attention/position',
  },
  'expert-models': {
    points: {
      what: 'The feed-forward part is replaced by several experts, and a router picks a few per token.',
      gain: 'You get the capacity of a large model with the computation of a smaller one.',
      memory: 'All experts still have to be in memory, although only a few run.',
      balance: 'Load has to be balanced between experts, in training and across GPUs.',
    },
    answer: [
      'In a normal transformer, every token passes through the same large feed-forward network. A mixture-of-experts layer has several of them, and a small router sends each token to only a few. Mixtral 8x7B is a well-known example. It has about 47 billion parameters, but uses about 13 billion per token, because two of its eight experts run at a time.',
      'What you gain is capacity per unit of computation. Quality follows the larger number more than you would expect, while the work per token follows the smaller one.',
      'What you pay is memory and complexity. All the experts have to be loaded, since the next token may need any of them. On several GPUs, tokens have to travel to where their expert is. And if the router favours a few experts, the others learn little and the busy ones become a bottleneck, so training adds a push towards balance. It pays off most when you serve a lot of traffic and the memory is well used. For a single user on one machine, memory is often the limit.',
    ],
    followUps: [
      {
        ask: 'Is each expert a specialist in a topic, such as law or code?',
        answer: 'Usually not in a way people would recognise. The router works on single tokens, and what the experts pick up is often closer to patterns of wording or syntax.',
      },
      {
        ask: 'How does this differ from sending requests to different models?',
        answer: 'Routing between models happens once per request, outside the model. Here the router is part of the network, was trained with it, and decides for every token in every such layer.',
      },
    ],
    mistakes: [
      'Quoting only the total parameter count, or only the active one. Memory follows the first, computation the second.',
      'Describing the experts as separate complete models that vote on an answer.',
    ],
    learn: 'transformer/experts',
  },
} satisfies Record<string, Answer>
