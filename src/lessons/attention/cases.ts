import { cases } from '../../components/diagrams/realCase'

/**
 * Most of these follow one sentence through a translation app. German has three words for “it”, so
 * the app has to know what “it” refers to.
 */
export const CASES = cases({
  wholePath: {
    who: 'A translation app turns “it” into German',
    story: '“The lamp fell on the table and it broke.” A broken lamp is “sie” in German, a broken table is “er”. The app has to find out which one is meant.',
    steps: [
      ['Embeddings', 'Nine words, nine lists of numbers. At this point “it” says only: some thing.'],
      ['Queries, keys, values', '“it” asks for a thing that was mentioned before. “lamp” and “table” both announce themselves as things.'],
      ['Scores', '“lamp” fits best, because it is the thing that did something in this sentence.', 'lamp 2.5   table 1.5   fell 0.5   the 0'],
      ['Mask and softmax', '“broke” comes later and is left out. The rest shares 100%.', 'lamp 51%   table 19%   fell 7%'],
      ['Mix', '“it” now mostly carries “lamp”. The next layers read “broke” as well, and the app writes “und sie zerbrach”.'],
    ],
  },
  projections: {
    who: 'A translation app reads the word “lamp”',
    story: '“The lamp fell on the table and it broke.” One list of numbers has to play three roles.',
    steps: [
      ['The embedding of “lamp”', 'A household object, used for light, a single thing.'],
      ['Query: what “lamp” looks for', 'Words that describe it. In “the old brass lamp”, it would find “old” and “brass”.'],
      ['Key: how it can be found', '“I am a thing, and I am the subject.” That is what “it” will search for later.'],
      ['Value: what it hands over', 'Its meaning, and that the German word “Lampe” is feminine. It is exactly what “it” needs to become “sie”.'],
    ],
  },
  scores: {
    who: 'A translation app compares “it” with two candidates',
    story: '“The lamp fell on the table and it broke.” The numbers are simplified: four per vector.',
    steps: [
      ['The query of “it”', 'It looks for a thing, a subject, and something that can break.', '[2, 1, 0, 1]'],
      ['Against “lamp”', 'A thing and the subject.', '[2, 1, 0, 0] → 4 + 1 + 0 + 0 = 5'],
      ['Against “table”', 'A thing, but less of a subject.', '[1, 1, 0, 0] → 2 + 1 + 0 + 0 = 3'],
      ['Divided by √4', '2.5 for “lamp” and 1.5 for “table”. The lead of one point becomes a clear preference in the next step.'],
    ],
  },
  softmax: {
    who: 'A translation app decides how much each word counts',
    story: 'The scores of “it” in “The lamp fell on the table and it broke” are 2.5 for “lamp”, 1.5 for “table”, 0.5 for “fell” and for itself, and 0 for four small words.',
    steps: [
      ['e to each score', 'Differences become ratios.', 'lamp 12.2   table 4.5   fell 1.6   it 1.6   others 1 each'],
      ['The total', '12.2 + 4.5 + 1.6 + 1.6 + 4 = 23.9'],
      ['Each one’s share', '12.2 ÷ 23.9 = 51% for “lamp”, 19% for “table”.'],
      ['Not all or nothing', '“table” keeps its 19%. A later layer that reads “broke” can still change its mind.'],
    ],
  },
  scaling: {
    who: 'A team trains its own translation model and gets stuck',
    story: 'Someone forgot the division by √d. The model is small, but its heads are 256 numbers wide.',
    steps: [
      ['Huge scores', 'With 256 products added up, a typical score is 16 instead of 1.'],
      ['One word takes everything', '“it” gives 99.9% to a single word from the first step on, and at the start that word is random.'],
      ['Nothing is learned', 'The other words have a share of about zero, so training cannot tell whether they would have been better. The loss stands still.'],
      ['One missing line', 'After the division, “it” starts with even shares, and within a few thousand steps it finds its nouns.', 'scores = q @ k.T / math.sqrt(256)'],
    ],
  },
  playground: {
    who: 'A restaurant app chooses between three dishes',
    story: 'Softmax is not only for words. The app scores dishes for a guest and shows them in proportion to their shares.',
    steps: [
      ['Scores 4, 2 and 1', 'Curry, pasta and salad, from the guest’s past orders.'],
      ['84%, 11%, 4%', 'The app shows curry most of the time and still offers something else now and then.'],
      ['Temperature 0.3', 'Curry gets 99.9%. The guest sees nothing else and gets bored.'],
      ['Temperature 3', '53%, 27% and 20%: far less of a favourite. The app settles at 1.'],
    ],
  },
  softmaxArithmetic: {
    who: 'The restaurant app shows its working',
    story: 'Curry has 4 points, pasta 2 and salad 1.',
    steps: [
      ['Divide by the temperature', 'At 1, the scores stay as they are.', '4   2   1'],
      ['e to the power of each', 'Curry pulls ahead.', '54.6   7.4   2.7'],
      ['Add them up', '54.6 + 7.4 + 2.7 = 64.7'],
      ['Divide by the total', '84%, 11% and 4%. If every dish had 10 points more, these shares would be the same.'],
    ],
  },
  mask: {
    who: 'A live subtitle tool may not know the future',
    story: 'The tool predicts the next word while a speaker is still talking. In training, it has the whole speech in front of it.',
    steps: [
      ['Without a mask', 'At “the lamp fell on the”, the model can simply look at the next word, “table”. In training it scores 100%.'],
      ['On stage', 'The next word has not been said yet. The model never learned to predict, and its subtitles are useless.'],
      ['With the mask', 'In training, “the” sees only the words before it. It has to learn that lamps fall on tables and floors.'],
      ['A useful side effect', 'What was worked out for earlier words never changes when new ones arrive, so it can be stored and used again.'],
    ],
  },
  mix: {
    who: 'A translation app gives “it” its meaning',
    story: '“it” has shares for each word before it: 51% “lamp”, 19% “table”, and the rest spread over the others.',
    steps: [
      ['51% of “lamp”', 'A light, a household object, feminine in German.'],
      ['19% of “table”', 'Furniture, masculine in German.'],
      ['A little of the rest', '“fell” adds that something just happened to it.'],
      ['The sum', '“it” now says: a thing, most likely the lamp, that fell. This is enough to choose “sie”.'],
    ],
  },
  heads: {
    who: 'One word, two questions, one translation',
    story: 'The word “broke” in “The lamp fell on the table and it broke”. The translator needs to know who broke, and when.',
    steps: [
      ['Head 1: what is this about?', '“broke” looks at “it” and “lamp”. The verb belongs to a single thing, so it is “zerbrach” and not “zerbrachen”.'],
      ['Head 2: what happened?', 'It looks at “fell”: another event, just before this one, in the past.'],
      ['Joined', 'Both results are put side by side and mixed. “broke” now knows its subject and its time.'],
      ['Why not one head?', 'A single head would have to split its 100% between “lamp” and “fell”, and would get half of each answer.'],
    ],
  },
  block: {
    who: 'The word “it” travels through a translation model',
    story: '“The lamp fell on the table and it broke.” The model has read everything and is about to write the German word after “und”.',
    steps: [
      ['Token embedding', '“it” is looked up in the table and could still be anything.'],
      ['Attention', 'It collects “lamp” from six words back, and the original stays in the stream.'],
      ['Feed-forward', '“it” plus “lamp, feminine” matches a learned pattern: a feminine pronoun is due.'],
      ['The same 32 times', 'Later layers settle details, such as the polite form or word order.'],
      ['Next-token scores', '“sie” gets the highest score, ahead of “er” and “es”.'],
    ],
  },
  watchCache: {
    who: 'A doctor dictates, and a tool completes the sentence',
    story: 'The report so far has 800 tokens. The tool adds one token after another.',
    steps: [
      ['The report is read once', 'Keys and values for 800 tokens are worked out and stored.', '800 computed'],
      ['First new token', 'Only its own key and value are new. The other 800 are read from memory.', '1 computed, 801 stored'],
      ['After 50 tokens', '850 calculations in total. Without the cache it would have been more than 40,000.', '800 + 50 = 850'],
      ['The doctor edits line 2', 'Everything after line 2 has to be worked out again. That is why the tool puts new notes at the end.'],
    ],
  },
  cacheEntry: {
    who: 'What the dictation tool keeps for the word “left”',
    story: '“Pain in the left knee since Monday.” Every later word may want to know which knee.',
    steps: [
      ['The key', '“I am a side of the body.” Later words compare their query with it.'],
      ['The value', '“left”. It is handed to every word that asks.'],
      ['Not kept', 'The query of “left” and its embedding. They were needed once, when “left” itself was read.'],
    ],
  },
  cacheMemory: {
    who: 'A city runs an open model for its 200 clerks',
    story: 'The city has Llama 3 8B on one GPU with 24 GB. The weights take 16 GB, so 8 GB are left for conversations.',
    steps: [
      ['One conversation', 'Clerks paste long letters. With 8,192 tokens, one conversation fills 1 GB.', '8,192 × 128 KB = 1 GB'],
      ['Eight at once', 'The memory is full. The ninth clerk has to wait, although the GPU has computing time to spare.'],
      ['Shared heads already help', 'With one key and value for every query head it would be 4 GB each, and only two clerks could work.'],
      ['Shorter texts', 'The tool now sends only the paragraphs that matter, about 2,000 tokens. More than 30 clerks can work at the same time.'],
    ],
  },
  cacheSize: {
    who: 'A translation service plans its memory',
    story: 'It runs Llama 3 8B, which has 8 key/value heads in each layer, for 40 chats of 2,000 tokens each.',
    steps: [
      ['One key: 256 bytes', '128 numbers of 2 bytes, for one word such as “lamp”.'],
      ['With its value: 512 bytes', 'How the word is found, and what it hands over.'],
      ['One layer: 4 KB', 'Eight heads look at “lamp” in eight ways.'],
      ['One word: 128 KB', '32 layers. Four letters of text have become more than a hundred thousand bytes.'],
      ['One chat: 250 MB', '2,000 tokens, about three pages of text.'],
      ['40 chats: about 10 GB', 'Next to 16 GB of weights, this needs a GPU with 32 GB or more.'],
    ],
  },
  position: {
    who: 'A bank reads two transfers with the same words',
    story: '“From savings to checking” and “From checking to savings” contain the same words. Only their places differ.',
    steps: [
      ['Without positions', 'Both sentences give the same attention scores. The bank might move the money the wrong way.'],
      ['Each place turns the arrow', '“savings” is turned by one step in the first sentence and by three in the second.'],
      ['Distance is what counts', '“from” and the account directly after it are one step apart in both, and a head learns to connect them.'],
      ['Moved text still works', 'If “Dear bank,” comes first, all places shift by the same amount. The distances stay, and so does the meaning.'],
    ],
  },
  speeds: {
    who: 'A clock tells you where you are in a day',
    story: 'The second hand alone cannot tell 9:00:15 from 14:32:15. Three hands with different speeds can.',
    steps: [
      ['The fast hand', 'Tells neighbours apart. In a text: “not good” and “good, not”.'],
      ['The middle hand', 'Tells whether two words are in the same sentence.'],
      ['The slow hand', 'Hardly moves within a page, and tells the start of a contract from its end.'],
      ['Read together', 'Every place in a text of thousands of tokens has its own combination.'],
    ],
  },
  spread: {
    who: 'A jury with more and more judges',
    story: 'Two equally good singers are scored by a jury. Every judge gives plus or minus one point at random.',
    steps: [
      ['4 judges', 'The totals typically end up about 2 points from zero.'],
      ['64 judges', 'About 8 points. The singers have not become more different. There are only more points to add.'],
      ['1,024 judges', 'About 32 points. Whoever leads by chance looks like a clear winner.'],
      ['Divide by √judges', 'The typical total is 1 again, whatever the size of the jury. Now a lead means something.'],
    ],
  },
  pairScore: {
    who: 'A phone assistant hears “Call her back”',
    story: 'Two people were mentioned: “My dentist phoned, then Anna wrote. Call her back.” This compares “her” with “dentist”.',
    steps: [
      ['Query of “her”', 'Looks for a person who got in touch.', '[2, 0, 0, 2]'],
      ['Key of “dentist”', 'A person who phoned.', '[2, 0, 0, 1]'],
      ['Multiply and add', '4 + 0 + 0 + 2 = 6. Divided by √4, the score is 3.'],
    ],
  },
  pairMask: {
    who: 'A phone assistant works while you speak',
    story: '“Call her back … no, call Anna.” At the word “her”, the correction has not been said yet.',
    steps: [
      ['“Anna” comes later', 'For “her”, the score is replaced by −∞.'],
      ['Its share is 0%', 'The assistant prepares a call to the dentist.'],
      ['The later word looks back', '“no” and “Anna” can see everything before them, so the assistant changes its plan when it gets there.'],
    ],
  },
  pairShare: {
    who: 'A phone assistant weighs two people',
    story: '“My dentist phoned, then Anna wrote. Call her back.” “her” gives 3 to “dentist” and 2 to “Anna”. The other six words get 0.',
    steps: [
      ['e to each score', '20.1 for “dentist”, 7.4 for “Anna”, 1 for each of the others.'],
      ['The total', '20.1 + 7.4 + 6 = 33.5'],
      ['20.1 ÷ 33.5 = 60%', '“Anna” gets 22%. Because the lead is not large, the assistant asks: “Call your dentist?”'],
    ],
  },
  pairValue: {
    who: 'A phone assistant fills in “her”',
    story: '60% of the attention goes to “dentist” and 22% to “Anna”.',
    steps: [
      ['The value of “dentist”', 'A person, saved in your contacts under “practice”.'],
      ['Times 60%', 'Most of the new meaning of “her”.'],
      ['Plus 22% of “Anna”', 'Added on top. “her” now points mainly to the dentist, and the assistant looks for that number.'],
    ],
  },
  projectionSum: {
    who: 'A school turns marks into three profiles',
    story: 'A matrix is a table of weights. A school uses one to turn six marks into scores for science, languages and arts.',
    steps: [
      ['Six marks', 'The input: maths 9, physics 8, German 6, English 7, music 5, art 4.'],
      ['A row of weights each', 'Maths counts 0.5 for science, 0 for languages and 0.1 for arts.'],
      ['Add up each column', 'Science: 9 × 0.5 + 8 × 0.5 = 8.5. A mark with weight 0 adds nothing.'],
      ['Three numbers', 'The same pupil, seen from three sides. Queries, keys and values are such views of one word.'],
    ],
  },
  embeddingBars: {
    who: 'A shop describes a rain jacket in numbers',
    story: 'Before the shop used learned vectors, a colleague scored each product by hand on six features.',
    steps: [
      ['Waterproof 1.0', 'Fully applies.'],
      ['Warm 0.3', 'A little.'],
      ['Formal 0', 'Not at all, so this feature adds nothing to any later sum.'],
      ['Learned instead', 'Today a model finds hundreds of features by itself. They work better, but nobody can say what number 212 stands for.'],
    ],
  },
  tokenEnters: {
    who: 'A bank’s assistant reads the word “bank”',
    story: '“I sat on the river bank and lost my card.” The assistant of a bank is likely to expect the wrong meaning.',
    steps: [
      ['One number', 'The tokenizer turns “ bank” into its place in the vocabulary.'],
      ['One row', 'It holds both meanings, money and river, because training saw both.'],
      ['The start of the stream', 'Still undecided. “river” stands right before it, and the first attention layer will make use of that.'],
    ],
  },
  insideAttention: {
    who: 'The word “card” finds out what happened to it',
    story: '“I sat on the river bank and lost my card.” This is one attention layer, seen from “card”.',
    steps: [
      ['A standard size', 'The vector of “card” is rescaled.'],
      ['32 questions', 'One head asks “whose?”, another “what happened to it?”.'],
      ['Place in the sentence', '“card” is one step after “my” and two after “lost”. That goes into the queries and keys.'],
      ['Shares and mixing', 'One head finds “my”, another “lost”. A third finds nothing useful and mostly looks at the first token.'],
      ['Back into the stream', '“card” now also says: mine, lost. The assistant can offer to block it.'],
    ],
  },
  insideHead: {
    who: 'The head that connects “card” with “lost”',
    story: '“I sat on the river bank and lost my card.” Only this one head, with made-up scores.',
    steps: [
      ['“card” against each word', 'The highest result is for “lost”.', 'lost 34   my 21   bank 11'],
      ['Divided by √128 ≈ 11.3', 'Now the scores have a sensible size.', 'lost 3.0   my 1.9   bank 1.0'],
      ['Nothing to hide', '“card” is the last word, so every other word is before it.'],
      ['Shares', '“lost” gets 55%, “my” 18%, “bank” 7%. Seven other words share the rest.'],
      ['55% “lost”', 'This is what “card” takes along to the next part of the layer.'],
    ],
  },
  insideFeedForward: {
    who: 'A pattern for “lost bank card”',
    story: '“card” has just collected “my” and “lost”. Now it is processed alone.',
    steps: [
      ['A standard size', 'Rescaled, as before attention.'],
      ['14,336 candidates', 'Among them, as an illustration: “object someone misses” and “birthday”.'],
      ['How much of each may pass', '“Object someone misses” is let through. “Birthday” is held back.'],
      ['Candidates times gates', 'Only what fits “lost card” is left.'],
      ['Added to the word', 'The stream now leans towards “block”, “replace” and “sorry”.'],
    ],
  },
  vectorToToken: {
    who: 'The assistant starts its reply about the lost card',
    story: 'The whole message has been read. The first word of the answer is due.',
    steps: [
      ['Scores for all words', '“I” 12.1, “Sorry” 11.8, “Don” 11.2, and about 128,000 others far below.'],
      ['Temperature 0.7', 'The bank wants calm, predictable replies. The gaps grow a little.'],
      ['Percentages', '“I” 48%, “Sorry” 31%, “Don” 13%, and 8% for the rest.'],
      ['Top-p 90%', 'The three leaders stay and thousands of odd openings are gone.'],
      ['“Sorry”', 'Drawn this time. The next words follow in the same way: “to hear that. Shall I block your card?”'],
    ],
  },
  serverRequest: {
    who: 'A city’s server handles one letter',
    story: 'A clerk pastes a letter of 1,500 tokens and asks for a summary. Seven other clerks are using the same GPU.',
    steps: [
      ['1,500 numbers', 'The letter becomes tokens within a millisecond.'],
      ['The letter is read', '0.3 seconds. The other seven clerks’ texts pause for a moment, so the server reads the letter in slices.'],
      ['One token for eight clerks', 'Each pass writes one token for everybody, because the weights only have to be loaded once.'],
      ['Shown to the clerk', 'The summary appears word by word, 180 tokens in about four seconds.'],
      ['200 MB are free again', 'The next letter in the queue can start.'],
    ],
  },
  textToVectors: {
    who: 'A city’s server reads “Dear Sir or Madam”',
    story: 'Nearly every letter starts like this.',
    steps: [
      ['17 characters', 'As the clerk pasted them.'],
      ['Four or five pieces', 'Common words, each with its space.'],
      ['The same numbers every time', 'So this start can be reused from an earlier letter, if everything before it was the same too.'],
      ['One row each', '4,096 numbers per piece. The four words now take more memory than the whole letter did as text.'],
    ],
  },
  insidePrefill: {
    who: 'The server reads the clerk’s second letter',
    story: 'The city’s instructions are 1,200 tokens long and come before every letter.',
    steps: [
      ['1,200 tokens are known', 'The instructions were read for the first letter, so their keys and values are still there.'],
      ['Only the letter is new', '900 tokens go through all 32 layers together.'],
      ['The last one counts', 'After “Summary:”, the scores say that “The” is likely to come first.'],
    ],
  },
  insideDecode: {
    who: 'One word of the summary: “neighbour”',
    story: 'The server has written “The writer complains about a” and is working on the next token.',
    steps: [
      ['Only for “a”', 'The newest token gets a query, a key and a value. The letter is not read again.'],
      ['Looks into the cache', 'It finds “neighbour” and “noise” in the letter, 700 tokens back.'],
      ['Thinks it over alone', '“complains about a” plus “neighbour, noise” is processed further, and the next layer goes on.'],
      ['“ neighbour”', 'After 32 layers it has the highest score and is sent to the clerk.'],
    ],
  },
})
