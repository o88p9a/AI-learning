import type { Answer } from '../types'

export const RETRIEVAL = {
  'rag-walkthrough': {
    points: {
      ahead: 'Ahead of time: extract the text, split it into chunks, embed them, and store them with their details.',
      question: 'Per question: search, choose the best passages, and put them in the prompt.',
      answer: 'The model answers from those passages, cites them, and may say that it does not know.',
      upkeep: 'You mention what keeps it running: updates, permissions, and measuring search on its own.',
    },
    answer: [
      'There are two pipelines. The first one runs ahead of time. I extract clean text from the documents, split it into chunks that each hold one complete thought, and turn every chunk into a vector with an embedding model. I store the vector together with the text, its source, its version and who may read it.',
      'The second one runs for each question. I search the index, usually with vectors and keywords together, and filter by what this user may see. A reranker can sort the best candidates more carefully. The top few passages go into the prompt with the question and a few rules: answer from these passages, cite them, and say so if the answer isn’t there.',
      'What makes it work in production is around that. The index has to follow every change and deletion in the sources. And I test search and answers separately, because a wrong answer can come from either: search missed the passage, or the model misread it. If each step is right nine times out of ten, the whole is right only about eight times out of ten.',
    ],
    followUps: [
      {
        ask: 'Which part would you build first?',
        answer: 'A thin version of everything on one source with about 30 real questions. That shows where it fails, which is usually text extraction or missing content, not the choice of database.',
      },
      {
        ask: 'Do you need a dedicated vector database?',
        answer: 'Often not at the start. A few hundred thousand vectors fit well in PostgreSQL with pgvector, next to the data and permissions you already have.',
      },
    ],
    mistakes: [
      'Listing products instead of explaining what each step does.',
      'Ending at “the model writes the answer”, with nothing about updates, permissions or testing.',
    ],
    learn: 'rag/pipelines',
  },
  'why-rag': {
    points: {
      gaps: 'The model has not seen private documents or recent events, and it is unreliable on rare details.',
      sources: 'With retrieved text, the answer can name its source, and people can check it.',
      control: 'You can update, delete or restrict a document without training anything.',
      honest: 'You name the price: another system that can miss the right passage.',
    },
    answer: [
      'What a model knows was fixed when its training ended. It has never seen our internal documents, it misses whatever happened since, and it’s shaky on details that were rare in its training data. RAG closes that gap at answer time: find the relevant text and put it in front of the model.',
      'There are two more benefits that matter to a business. The answer can point to its source, so a person can check it. And we stay in control of the knowledge. If a policy changes, I update one document. If someone may not read a file, the search leaves it out. None of that works with facts stored in the weights.',
      'It isn’t free, though. It adds a second system that has to be kept up to date, and that can return the wrong passage. If the material is small and everyone may see it, I’d put it straight into the prompt. And if the answer is a live number, such as a stock level, I’d call an API or a database, not search documents.',
    ],
    followUps: [
      {
        ask: 'What if the documents contradict what the model learned?',
        answer: 'I tell it that the documents win, and test that with cases where they differ. Models mostly follow the prompt, but they can slip back to what they learned.',
      },
      {
        ask: 'When is RAG the wrong tool?',
        answer: 'For totals and counts, live values, or questions about a whole collection. “How many contracts end in May?” is a database query. Search would return a few similar passages and miss the rest.',
      },
    ],
    mistakes: [
      'Saying that RAG trains the model on your documents.',
      'Claiming that it removes hallucinations.',
    ],
    learn: 'rag/problem',
  },
  'chunk-size': {
    points: {
      tradeoff: 'Small chunks are found precisely but lose context. Large ones keep it but bury the answer.',
      structure: 'You split along the document’s own structure, such as headings, paragraphs and tables.',
      context: 'You add what the chunk loses: the document title and section.',
      test: 'You compare a few settings on real questions, instead of trusting a default number.',
    },
    answer: [
      'A chunk is what search returns, so I want each one to hold a complete thought that makes sense alone. If it’s too small, the condition ends up in one chunk and the exception in the next. If it’s too large, the vector becomes an average of several topics, and the right sentence is hard to find.',
      'I split along the structure the document already has: headings first, then paragraphs, and I keep tables and code together. If a section is still too long, I cut it at sentence boundaries, perhaps with a small overlap. A few hundred tokens is a common starting point, but that depends on the content. An FAQ wants one chunk per question. A contract may want one per clause.',
      'Then I repair what splitting breaks. A chunk that says “it expires after 30 days” is useless if nobody knows what “it” is, so I put the title and heading in front. I can also search small chunks and hand the model the whole section around the match. To choose between options, I run them against a set of real questions and check how often the right passage is found.',
    ],
    followUps: [
      {
        ask: 'How do you handle tables?',
        answer: 'I keep the header with the rows. For a long table, I repeat the header in every chunk or turn each row into a short sentence. If people need sums or filters, the table belongs in a database.',
      },
      {
        ask: 'You want to change the chunk size later. What does that involve?',
        answer: 'Splitting and embedding everything again. I build the new index next to the old one, compare both on the test questions, and switch over when it is better.',
      },
    ],
    mistakes: [
      'Naming one number as the right size for everything.',
      'Tuning the size before checking whether text extraction even works.',
    ],
    learn: 'rag-chunking/split',
  },
  'hybrid-search': {
    points: {
      vector: 'Vector search finds the same meaning in different words.',
      keyword: 'Keyword search finds exact terms: codes, names, product numbers.',
      merge: 'The two lists are merged by rank, for example with reciprocal rank fusion, because their scores do not compare.',
      proof: 'You check on your own questions that the combination beats each one alone.',
    },
    answer: [
      'They fail in different places. Vector search understands that “I can’t sign in” and “password reset” belong together. But it’s weak on exact strings: ask for error E4017, and it may return E4071, because to the embedding model they look alike. Keyword search is the opposite. It finds E4017 at once, but misses a page that uses other words.',
      'Real users ask both kinds of question, often in one sentence. So I run both searches in parallel and merge the results. I can’t just add the scores, since a BM25 score and a cosine similarity are on different scales. The simple and robust way is reciprocal rank fusion: each list gives a passage points based on its position, and a passage that ranks well in both rises to the top.',
      'The cost is a second index and a bit more complexity, and the searches run side by side, so there’s little extra delay. I’d still test it. On short, uniform texts one of the two may be enough. On technical documentation the combination usually wins clearly.',
    ],
    followUps: [
      {
        ask: 'How does BM25 rank its matches?',
        answer: 'Rare words count more than common ones, repeating a word helps less each time, and long passages are discounted, because they contain more words by chance.',
      },
      {
        ask: 'Would you weight the two lists differently?',
        answer: 'Only with a test set that shows it helps. Equal weights are a good default. If many questions contain codes or names, more weight for keywords can pay off.',
      },
    ],
    mistakes: [
      'Calling keyword search outdated.',
      'Adding the raw scores of both searches together.',
    ],
    learn: 'rag-search/hybrid',
  },
  reranker: {
    points: {
      together: 'It reads the question and a passage together, so it judges the match more accurately.',
      apart: 'Embeddings are made without knowing the question. That is why they can be prepared and are fast.',
      funnel: 'It runs once per candidate, so you use it only on the best 50 or so from the first search.',
      ceiling: 'It can only sort what the first search found.',
    },
    answer: [
      'In vector search, the passage was turned into a vector long before anyone asked the question. That makes it fast, but the vector has to be a general summary. A reranker reads the question and the passage together, so it can notice that this passage mentions signing in but doesn’t help someone who is locked out.',
      'That accuracy has a price. It’s a model call for each pair of question and passage, and nothing can be prepared in advance. For a million passages that would take far too long. So I build a funnel: a fast search brings back perhaps 50 candidates, the reranker sorts those, and the best five go into the prompt.',
      'Two things to keep in mind. The reranker can’t repair the first step. If the right passage isn’t among the 50, it’s lost, so I measure how often it’s in there. And it adds delay, often around a hundred milliseconds or more. I check on my test questions that the better order is worth that. It usually helps most when many passages look similar.',
    ],
    followUps: [
      {
        ask: 'How many candidates would you rerank?',
        answer: 'I would look at how often the right passage is in the top 20, 50 and 100, and stop where the gain flattens out. Then I check that the delay still fits.',
      },
      {
        ask: 'Can a language model do the reranking?',
        answer: 'Yes, and it can follow instructions such as “prefer the newest version”. It is slower and more expensive than a small specialised model, so I would use it when those instructions matter.',
      },
    ],
    mistakes: [
      'Expecting a reranker to fix passages that search never found.',
      'Adding one without measuring the extra delay.',
    ],
    learn: 'rag-search/rerank',
  },
  'search-metrics': {
    points: {
      set: 'You build a test set: real questions with the passages that answer them.',
      recall: 'Recall at k: how often the right passage is among the first k results.',
      order: 'A ranking measure such as MRR shows how high it stands.',
      separate: 'You measure search apart from the answer, so you know which one failed.',
    },
    answer: [
      'I measure search on its own, before any language model is involved. For that I need a test set: real questions, each with the passages that answer it. Fifty to a hundred good ones are enough to start. I take them from support tickets or search logs, because questions I make up tend to use the same words as the documents.',
      'The first number I look at is recall at k, where k is how many passages I put in the prompt. If the right one isn’t among them, the model has no chance. Then I look at order. Mean reciprocal rank tells me how high the first right passage stands, and nDCG helps when several passages are useful to different degrees.',
      'This runs in seconds and costs almost nothing, so I can compare chunk sizes or search methods all day. I also look at the questions that fail, one by one, because an average hides that all the questions about one product are failing. And I keep a few questions with no answer in the documents, to check that the system can come back empty.',
    ],
    followUps: [
      {
        ask: 'You have no users yet. Where do questions come from?',
        answer: 'I ask the people who answer them today, such as support staff. I can also let a model write questions from the documents, but I review them and mark them, because they are easier than real ones.',
      },
      {
        ask: 'Recall is 95 percent, but answers are still poor. What next?',
        answer: 'Then search is probably not the problem. I check whether the model uses the passages: too many of them, the right one in the middle, unclear rules, or two documents that contradict each other.',
      },
    ],
    mistakes: [
      'Judging only the final answers, so that you cannot tell search failures from model failures.',
      'Testing with questions that copy the wording of the documents.',
    ],
    learn: 'rag-production/measure',
  },
  'wrong-answer': {
    points: {
      replay: 'You start from the stored trace: the question, the passages found, the prompt and the answer.',
      follow: 'You follow the right passage through each step and find where it disappears.',
      causes: 'You tell apart: not in the documents, not found, dropped later, or misread by the model.',
      test: 'You fix that step and add the case to the test set.',
    },
    answer: [
      'I don’t start with the prompt. I start with the trace of that request and ask where the right passage got lost.',
      'First: does the right information exist at all, and is it current? Often the document is missing or out of date, and then it’s a content problem. Second: is it in the index as readable text, or did the PDF extraction scramble the table? Third: did search return it? If not, I look at the wording, the chunking and the filters. Fourth: was it found, but dropped by the reranker or a limit on length? And last: it was in the prompt, and the model ignored it, misread it, or followed another passage that contradicts it.',
      'Each of those has a different fix, so finding the step is most of the work. After the fix, I add the question to the test set and run all of it, because a change that helps this case can break others. If I see the same step failing for many questions, I work on that before anything else.',
    ],
    followUps: [
      {
        ask: 'What has to be logged so that this is possible?',
        answer: 'The question and its rewritten form, the ids, scores and versions of the passages, the final prompt, the model version, the answer and the user’s feedback. Personal data needs limits on access and storage time.',
      },
      {
        ask: 'Two documents contradict each other. What do you do?',
        answer: 'Find out why. One may be old and should be removed, or both are right for different cases and need a label that says which. The model should not have to guess.',
      },
    ],
    mistakes: [
      'Editing the prompt first, although the model never saw the right passage.',
      'Fixing the one case, without a test that shows nothing else got worse.',
    ],
    learn: 'rag-production/diagnose',
  },
  'document-access': {
    points: {
      inside: 'The filter runs inside the search, so forbidden text never reaches the prompt.',
      copy: 'Permissions are copied from the source with each document and kept up to date.',
      user: 'The user’s identity and groups come from the login, never from the model or the chat.',
      leaks: 'You check side doors: caches, logs, citations and counts.',
    },
    answer: [
      'The rule I follow: if a passage reaches the prompt, assume the user can get it out. An instruction such as “don’t reveal this” is not access control. So the search has to leave out whatever this user may not read.',
      'For that, I store who may read each document next to its chunks, copied from the source system. At question time, the server takes the user’s identity from the login, looks up their groups, and adds them as a filter to the search. The model never supplies the user’s identity. It’s also important that the filter works during the search. If I take the ten closest results and then remove the forbidden ones, there may be nothing left.',
      'The hard part is keeping it current. When someone loses access, that has to reach the index quickly, and for sensitive sources I’d check again at the source before showing a passage. Then I look at the side doors. A cached answer must not be served to someone with fewer rights. Logs contain document text. Even a title in a citation can reveal too much. And I test it automatically, with users who should get nothing.',
    ],
    followUps: [
      {
        ask: 'Would you build one index per customer?',
        answer: 'For separate companies, a separate index or partition is safer, because a forgotten filter cannot mix them. Within a company, with many overlapping groups, filters on one index are more practical.',
      },
      {
        ask: 'How fast must a removed permission take effect?',
        answer: 'That is for the business to decide, so I ask. Events from the source usually bring it down to minutes, a regular full comparison catches what was missed, and a check at the source closes the gap for sensitive files.',
      },
    ],
    mistakes: [
      'Asking the model in the prompt to keep documents secret.',
      'Filtering after the search has picked its top results.',
    ],
    learn: 'rag-production/access',
  },
  'stale-index': {
    points: {
      changes: 'You process only what changed, for example by comparing content hashes.',
      deletions: 'Deletions and permission changes need their own handling, because a list of edits does not show them.',
      both: 'You combine quick events with a slower full comparison.',
      visible: 'You measure how old the index is, and show the date of a source.',
    },
    answer: [
      'The index is a copy, so I treat this as a synchronisation problem. Each source gets a connector that remembers where it stopped and asks for everything that changed since. I compare a hash of the content, and embed only chunks that are really different, because embedding everything again is slow and costs money.',
      'Edits are the easy part. Deletions are the trap: a list of changed pages doesn’t contain the page that’s gone. If I miss it, the assistant keeps quoting a document that no longer exists. Changed permissions are often missing from that list as well. So I use webhooks where they exist, for speed, and regularly compare the full list of ids and permissions in the source with the index, for correctness.',
      'A document should also change in one step, so that nobody finds half of the old version and half of the new one. And I watch the age: how long it takes from an edit in the source until search can find it, and which connector hasn’t succeeded lately. In the answer itself, I show the source and its date.',
    ],
    followUps: [
      {
        ask: 'You switch to a new embedding model. What happens to the index?',
        answer: 'Everything has to be embedded again, since vectors of two models cannot be compared. I fill a second index while the old one keeps serving, test it, and then switch.',
      },
      {
        ask: 'How would you handle a request to erase someone’s data?',
        answer: 'I need to know every place a document was copied to: raw files, chunks, vectors, caches, logs, test sets and backups. I record the origin with every copy, so that a deletion can follow it.',
      },
    ],
    mistakes: [
      'Rebuilding everything every night as the only plan, with content that is up to a day old.',
      'Forgetting deleted pages and changed permissions.',
    ],
    learn: 'kb-sources/changes',
  },
  hnsw: {
    points: {
      graph: 'Each vector is linked to some of its close neighbours, which gives a graph.',
      layers: 'Sparse upper layers allow long jumps, and the bottom layer holds every vector.',
      walk: 'A search always moves to neighbours closer to the question, and keeps a list of the best candidates.',
      tradeoff: 'It can miss a close vector. You trade accuracy against speed, memory and build time.',
    },
    answer: [
      'Comparing the question with every vector is exact, but the work grows with the collection. HNSW builds a graph in advance, where each vector is linked to some of its closest neighbours. To search, you start somewhere, look at the neighbours, move to whichever is closer to the question, and repeat.',
      'With only short links, crossing a large graph would take many steps. So there are layers. The top one holds just a few vectors with long links, and each layer below holds more, down to the bottom one with all of them. You take big jumps at the top, then drop down and refine. It’s like taking a motorway, then a main road, then a side street.',
      'The result is approximate. The walk can end in a good area and still miss a closer vector somewhere else. That’s why the search keeps a list of candidates and doesn’t follow just one path. A longer list, called ef_search in pgvector, means better recall and slower queries. More links per vector improve recall too, but cost memory and build time. I measure recall by comparing with an exact search on a sample of real questions.',
    ],
    followUps: [
      {
        ask: 'When would you not use it?',
        answer: 'With a small collection, exact search is fast enough and never misses. And when the vectors do not fit in memory, a method based on groups or on disk may suit better.',
      },
      {
        ask: 'What makes deletes awkward in such a graph?',
        answer: 'Other vectors may be reachable only through the deleted one. So many systems mark it as deleted and clean up later. With many deletes, speed and recall can suffer until then.',
      },
    ],
    mistakes: [
      'Saying that it always returns the closest vectors.',
      'Describing it as a tree. It is a graph with layers, and you can move between neighbours in any direction.',
    ],
    learn: 'rag-indexes/hnsw',
  },
  'filtered-search': {
    points: {
      cause: 'The index picked its closest candidates first, and the filter removed most of them afterwards.',
      rare: 'The rarer the matching documents, the fewer are left.',
      fixes: 'You name fixes: keep searching until enough are found, filter during the search, partition, or search exactly.',
      choose: 'The choice depends on how many documents pass the filter.',
    },
    answer: [
      'The filter most likely ran after the index search. An approximate index returns a fixed number of closest candidates, say 40. If only five percent of all documents pass the filter, I expect about two of those 40 to survive. The other matches exist, but the search never got to them.',
      'There are several ways out. The search can continue until it has enough results that pass. In pgvector that’s called an iterative scan, and since version 1.0 it’s on by default for HNSW, so I’d check which version and settings we run. Some databases check the filter while walking through the graph. If the filter is always the same field, such as the customer, I can partition the data so that each part has its own index.',
      'And if a filter leaves only a few thousand documents, I skip the vector index: select them with a normal index and compare exactly. That’s fast and misses nothing. So I look at how selective the typical filters are, test recall with the filters on, and not just without them. The dangerous version of this bug is the one where it returns ten results and none of them are the best ones.',
    ],
    followUps: [
      {
        ask: 'Why not simply fetch 1,000 candidates and filter those?',
        answer: 'It works for mild filters, but it is slower for everyone and still fails for a user who may read only one document in 100,000. It moves the problem and does not remove it.',
      },
      {
        ask: 'How would you catch this in production?',
        answer: 'Log how many results come back after filtering, and alert when it is often fewer than requested. In tests, compare with an exact search using the same filter for users with few rights.',
      },
    ],
    mistakes: [
      'Blaming the embedding model, although the matching documents were cut off by the filter.',
      'Removing the filter from the search and trusting the model to ignore forbidden documents.',
    ],
    learn: 'rag-indexes/filter',
  },
  'agentic-search': {
    points: {
      fixed: 'A fixed step suits simple questions: one search, predictable cost and delay.',
      tool: 'As a tool, the model can search again, rephrase, and combine several sources.',
      price: 'That takes more calls, more time and more tokens, and it can stop too early or loop.',
      decide: 'You decide by the questions, and can route simple ones past the loop.',
    },
    answer: [
      'With a fixed step, every question triggers one search, and the model answers from what came back. That’s fast, cheap and easy to test. For questions like “how do I reset my password” it’s all you need.',
      'It breaks when one search isn’t enough. “Which of our suppliers were affected by last month’s outage?” needs one search to find the outage and another based on the result. There the model has to look at what it found and decide what to look for next. So I give it search as a tool, possibly next to others, such as a database query or opening a whole document.',
      'I pay for that. Each round is another model call, so delay and cost go up and vary from question to question. The agent can stop too early, or keep searching for something that doesn’t exist. So I set a limit on the number of searches, tell it how to report that nothing was found, and look at the path it took as well as the answer. Before choosing, I’d sort real questions by type. If 90 percent need one search, I keep the fixed path for those and send only the rest to the loop.',
    ],
    followUps: [
      {
        ask: 'How do permissions change when the agent does the searching?',
        answer: 'They must not depend on it. The tool runs with the user’s rights, set by the server. If the model could pass the user or their groups as an argument, a manipulated document could change them.',
      },
      {
        ask: 'Coding agents often use plain text search instead of vectors. Why does that work?',
        answer: 'Code has exact names to search for, the files are always current, and the agent can try again with a better term. For questions in everyday language, where the words differ, vector search helps more.',
      },
    ],
    mistakes: [
      'Calling the agent version better in every case.',
      'Having no limit on the number of searches.',
    ],
    learn: 'rag-production/patterns',
  },
} satisfies Record<string, Answer>
