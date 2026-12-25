import source from '../samples/searchPassages.ts?raw'
import { callCost, count, dollars, duration, percent, SPEED } from '../numbers'
import { insideCompanySearch } from './inside/companySearch'
import type { Exercise } from '../types'

const QUESTIONS = 1_500_000
const PASSAGE = 400
const PROMPT = 800
const OUTPUT = 350

export const companySearch: Exercise = {
  id: 'company-search',
  level: 'Medium',
  title: 'Company search with permissions',
  summary: 'Answer questions from two million internal documents, showing each person only what they may read.',
  tldr: 'RAG means search first, then let the model answer from what was found. Most bad answers are search failures. In a company, showing the wrong person a true answer is a failure too.',
  example:
    '“How much parental leave do I get in Germany?” Search finds the German policy among 20 million passages, the model answers from it, and the reader gets a link to check.',
  facts: [
    { label: 'Content', value: '2 million documents in wikis, drives and tickets. Cut up, that is 20 million passages of 400 tokens.' },
    { label: 'People', value: '8,000 employees ask 50,000 questions a day. An average reader may open a third of the documents.' },
    { label: 'Answers', value: '800 tokens of instructions plus the passages you send, and 350 tokens of answer.' },
    { label: 'Questions', value: 'Many are follow-ups, such as “and in Germany?”' },
  ],
  sizing: [
    {
      id: 'vectors',
      prompt: 'Each passage is stored as 1,024 numbers of 4 bytes. How large are the vectors alone?',
      unit: 'GB',
      answer: 82,
      tolerance: 0.08,
      working:
        '20 million × 1,024 × 4 bytes = 82 GB. A graph index over them adds more, and it wants to be in memory. Storing each number in 1 byte cuts this to 20 GB for a small loss in accuracy.',
    },
    {
      id: 'input',
      prompt: 'You send 8 passages with each question. How many input tokens is that a question?',
      unit: 'tokens',
      answer: 4000,
      tolerance: 0.02,
      working: '800 + 8 × 400 = 4,000. Passages are 80% of what you pay to read, so sending fewer, better ones is the main saving.',
    },
  ],
  parts: [
    {
      id: 'ui',
      name: 'Chat page',
      at: [0, 1],
      fixed: true,
      tldr: 'Shows the answer with links to its sources.',
      example: 'Each sentence carries a number that opens the passage behind it.',
      tradeoff: 'People stop checking links once they trust it, so the links can’t be the only safeguard.',
    },
    {
      id: 'api',
      name: 'Search API',
      at: [1, 1],
      fixed: true,
      tldr: 'Knows who is asking, runs the search, and calls the model.',
      example: 'Takes the reader’s groups from the login token, never from the question.',
      tradeoff: 'If it searches as an all-powerful service account, every bug becomes a leak.',
    },
    {
      id: 'index',
      name: 'Passage index',
      at: [2, 1],
      fixed: true,
      tldr: 'Finds the passages most likely to hold the answer.',
      example: 'Meaning search links “time off for a new baby” to “parental leave”. Word search finds “ERR_4012”.',
      tradeoff: 'Meaning search is weak on codes and names. Word search is weak on paraphrase. Together they cover each other.',
      settings: [
        {
          id: 'search',
          label: 'Search by',
          options: [
            { id: 'meaning', label: 'Meaning' },
            { id: 'both', label: 'Meaning and words' },
          ],
        },
      ],
    },
    {
      id: 'model',
      name: 'Model',
      at: [4, 1],
      fixed: true,
      tldr: 'Writes the answer from the passages it is given.',
      example: 'Told to answer only from the passages, and to say so when they don’t contain the answer.',
      tradeoff: 'A larger model can’t answer from a passage it was never sent.',
      settings: [
        {
          id: 'tier',
          label: 'Size',
          options: [
            { id: 'large', label: 'Large' },
            { id: 'small', label: 'Small' },
          ],
        },
      ],
    },
    {
      id: 'ingest',
      name: 'Indexer',
      at: [2, 2],
      fixed: true,
      tldr: 'Reads changed documents and their permissions, cuts them up and stores the passages.',
      example: 'A wiki page is edited. An event arrives, and its 12 passages are replaced.',
      tradeoff: 'Events can get lost, so run a slow full comparison as well.',
      settings: [
        {
          id: 'when',
          label: 'Updates',
          options: [
            { id: 'nightly', label: 'Every night' },
            { id: 'events', label: 'On every change' },
          ],
        },
      ],
    },
    {
      id: 'rewriter',
      name: 'Question rewriter',
      at: [1, 0],
      tldr: 'A quick model call that turns a follow-up into a complete question.',
      example: '“And in Germany?” becomes “How much parental leave do employees in Germany get?”',
      tradeoff: 'It adds 350 ms, so skip it for the first question of a conversation.',
    },
    {
      id: 'filter',
      name: 'Permission filter',
      at: [2, 0],
      tldr: 'Limits the search to documents this reader may open.',
      example: 'Every passage stores its allowed groups. The query only matches the reader’s.',
      tradeoff: 'Filter after the search instead, and most of what you found is thrown away.',
      settings: [
        {
          id: 'where',
          label: 'Filter',
          options: [
            { id: 'after', label: 'After the search' },
            { id: 'inside', label: 'Inside the search' },
          ],
        },
      ],
    },
    {
      id: 'reranker',
      name: 'Reranker',
      at: [3, 1],
      tldr: 'A model that reads the question and a passage together, and scores the fit.',
      example: 'Search returns 60 candidates. The reranker finds the best 8.',
      tradeoff: 'Far more accurate than comparing vectors, but too slow to run on more than a few hundred.',
    },
    {
      id: 'checker',
      name: 'Source check',
      at: [4, 2],
      tldr: 'Tests whether each sentence is supported by the passage it cites.',
      example: 'No passage mentions a deadline, so the sentence about the deadline is removed.',
      tradeoff: 'It proves the answer matches the source. It can’t tell you the source is out of date.',
    },
    {
      id: 'evals',
      name: 'Search evals',
      at: [4, 0],
      tldr: 'Real questions with the passage that answers them, to measure search on its own.',
      example: '500 questions. How often is the right passage in the results?',
      tradeoff: 'Someone has to label them. Start with 50, and add each complaint you get.',
    },
    {
      id: 'semantic',
      name: 'Similar-answer cache',
      at: [0, 0],
      tldr: 'Returns a stored answer when a new question looks like an old one.',
      example: 'Two people ask the same thing. The second gets the first one’s answer.',
      tradeoff: 'The second person may not be allowed to read what the first one was.',
    },
    {
      id: 'graph',
      name: 'Knowledge graph',
      at: [3, 2],
      tldr: 'People, projects and the links between them, extracted from the documents.',
      example: 'Helps with “which teams depend on services owned by Ana?”',
      tradeoff: 'Costly to build and keep current. Few questions need it, so wait for evals that show they do.',
    },
  ],
  inside: insideCompanySearch,
  wires: [
    { from: 'ui', to: 'api' },
    { from: 'api', to: 'rewriter' },
    { from: 'api', to: 'index' },
    { from: 'filter', to: 'index' },
    { from: 'index', to: 'reranker' },
    { from: 'reranker', to: 'model' },
    { from: 'index', to: 'model', unless: ['reranker'] },
    { from: 'model', to: 'checker' },
    { from: 'evals', to: 'model', background: true },
    { from: 'ingest', to: 'index', background: true },
    { from: 'api', to: 'semantic' },
    { from: 'index', to: 'graph' },
  ],
  dials: [
    { id: 'candidates', part: 'reranker', label: 'Candidates to rerank', min: 10, max: 150, step: 10, start: 20 },
    { id: 'passages', part: 'model', label: 'Passages sent to the model', min: 1, max: 30, step: 1, start: 20 },
  ],
  evaluate(design) {
    const tier = design.is('model.tier', 'small') ? 'small' : 'large'
    const speed = SPEED[tier]
    const passages = design.dial('passages')
    const reranks = design.has('reranker')
    const candidates = reranks ? Math.max(design.dial('candidates'), passages) : passages

    const words = design.is('index.search', 'both')
    const found = (words ? 0.97 : 0.86) - 0.5 * Math.exp(-candidates / 20)
    const kept = reranks ? 1 - 0.35 * Math.exp(-passages / 3) : 1
    const followUps = design.has('rewriter') ? 1 : 0.8
    const filters = design.has('filter')
    const inside = filters && design.is('filter.where', 'inside')
    const survives = filters && !inside ? 0.7 : 1
    const recall = found * kept * followUps * survives

    const input = PROMPT + passages * PASSAGE
    const spans = [
      { part: 'api', label: 'Identify the reader', ms: 40 },
      ...(design.has('semantic') ? [{ part: 'semantic', label: 'Look for a similar question', ms: 40 }] : []),
      ...(design.has('rewriter') ? [{ part: 'rewriter', label: 'Complete the question', ms: 350 }] : []),
      { part: 'index', label: 'Search', ms: words ? 140 : 130 },
      ...(filters && !inside ? [{ part: 'filter', label: 'Check each permission', ms: 60 }] : []),
      ...(design.has('graph') ? [{ part: 'graph', label: 'Follow the links', ms: 250 }] : []),
      ...(reranks ? [{ part: 'reranker', label: `Score ${candidates} candidates`, ms: 60 + 3 * candidates }] : []),
      { part: 'model', label: 'Read the passages', ms: speed.wait + input / speed.read },
      ...(design.has('checker') ? [{ part: 'checker', label: 'Check the first sentence', ms: 100 }] : []),
    ]
    const wait = spans.reduce((sum, span) => sum + span.ms, 0)
    const readableAfter = spans.length

    const answering = QUESTIONS * callCost(tier, input, OUTPUT) * (design.has('semantic') ? 0.75 : 1)
    const extras =
      1500 +
      (design.has('rewriter') ? 600 : 0) +
      (reranks ? 1500 : 0) +
      (design.has('checker') ? 900 : 0) +
      (design.has('graph') ? 6000 : 0)
    const total = answering + extras
    const events = design.is('ingest.when', 'events')

    return {
      trace: {
        title: 'One slow question, among the slowest 5%',
        spans: [...spans, { part: 'model', label: 'Write the rest', ms: (OUTPUT / speed.write) * 1000 }],
        readableAfter,
      },
      metrics: [
        {
          id: 'recall',
          label: 'Right passage reaches the model',
          shown: percent(recall),
          target: 'at least 90%',
          ok: recall >= 0.9,
          how: [
            `Search puts it in the top ${candidates} for ${percent(found)} of questions.`,
            reranks && `Cutting to ${passages} keeps ${percent(kept)} of those.`,
            !design.has('rewriter') && 'A fifth is lost to follow-ups that make no sense on their own.',
            survives < 1 && 'Filtering afterwards leaves too few passages, and loses 30%.',
          ]
            .filter(Boolean)
            .join(' '),
        },
        {
          id: 'wait',
          label: 'Wait for the first sentence',
          shown: duration(wait),
          target: 'under 2 s',
          ok: wait < 2000,
          how: 'Every step up to the first sentence runs in order, so each part you add is time the reader waits.',
        },
        {
          id: 'cost',
          label: 'Cost a month',
          shown: dollars(total),
          target: 'under $15,000',
          ok: total < 15_000,
          how: `${count(input)} tokens in and ${OUTPUT} out for ${count(QUESTIONS)} questions cost ${dollars(answering)}. Index and extra steps add ${dollars(extras)}.`,
        },
        {
          id: 'fresh',
          label: 'Edits and access changes apply in',
          shown: events ? '2 min' : '24 h',
          target: 'under 10 min',
          ok: events,
          how: events
            ? 'Each change sends an event, and the indexer updates the passages and their allowed groups.'
            : 'The index is a copy. Until the next run it holds yesterday’s text and yesterday’s permissions.',
        },
      ],
    }
  },
  incidents: [
    {
      id: 'salary',
      title: 'An intern asks what directors earn',
      story: 'The salary sheet is in a drive that only HR can open. It is also in your index.',
      hint: 'The model can’t leak what it was never sent.',
      run: (design) =>
        design.has('filter')
          ? { ok: true, at: 'filter', text: 'The sheet never matches for this reader. The answer says that nothing was found, without hinting that something exists.' }
          : { ok: false, at: 'index', text: 'Search returns the sheet, and the model summarises it helpfully, with a citation.' },
    },
    {
      id: 'moved',
      title: 'Someone changes teams at noon',
      story: 'They lost access to an acquisition project. At five past twelve they ask about it.',
      hint: 'How old is the copy of the permissions you filter on? And is any answer reused between people?',
      run: (design) =>
        design.has('semantic')
          ? { ok: false, at: 'semantic', text: 'A colleague asked the same this morning. The cache returns that answer, and no permission is checked.' }
          : design.has('filter') && design.is('ingest.when', 'events')
            ? { ok: true, at: 'ingest', text: 'The access change reached the index two minutes later. The project is gone from their results.' }
            : { ok: false, at: 'ingest', text: 'The index still has last night’s permissions, or none at all. They read the plan.' },
    },
    {
      id: 'code',
      title: 'What does ERR_4012 mean?',
      story: 'The answer is on one wiki page. The code appears there and nowhere else.',
      hint: 'An embedding of an error code means very little.',
      run: (design) =>
        design.is('index.search', 'both')
          ? { ok: true, at: 'index', text: 'Word search finds the one page that contains it, and fusion ranks it first.' }
          : { ok: false, at: 'index', text: 'Meaning search returns pages about errors in general. The model picks ERR_4021 and sounds sure.' },
    },
    {
      id: 'nothing',
      title: 'A question with no answer',
      story: '“What is our policy on bringing pets to the Oslo office?” Nobody has ever written one.',
      hint: 'Search always returns something. What notices that it doesn’t support the answer?',
      run: (design) =>
        design.has('checker')
          ? { ok: true, at: 'checker', text: 'The model drafts an answer from the Berlin policy. The check finds no support for Oslo, so the reader is told there is no policy.' }
          : { ok: false, at: 'model', text: 'The closest passages are about Berlin. The model answers for Oslo with confidence.' },
    },
    {
      id: 'embedding',
      title: 'You change the embedding model',
      story: 'The new one tops the leaderboards. All 20 million passages have to be embedded again.',
      hint: 'Leaderboards don’t contain your documents. How would you know it got worse?',
      run: (design) =>
        design.has('evals')
          ? { ok: true, at: 'evals', text: 'You build the new index beside the old one and compare both. Recall on German questions falls 9 points, so you don’t switch.' }
          : { ok: false, at: 'index', text: 'You switch. German employees find less, and it takes a month of complaints to see the pattern.' },
    },
  ],
  review: [
    {
      id: 'post',
      prompt: 'Why is filtering permissions after the search worse than inside it?',
      options: [
        { text: 'It lets forbidden passages reach the model.', why: 'Done correctly it doesn’t. The filter still runs before the model call.' },
        { text: 'It throws away most results, and allowed passages further down were never fetched.', why: 'You fetched the best 8 overall. This reader needed the best 8 they may read.' },
        { text: 'It needs a second database.', why: 'It needs nothing extra, which is why it is tempting.' },
      ],
      answer: 1,
      step: 'build',
    },
    {
      id: 'more',
      prompt: 'The right passage is found but ranked 14th. Which fix costs least at answer time?',
      options: [
        { text: 'Send 30 passages instead of 8.', why: 'It works, but you pay for 8,800 more input tokens on every question, and the wait grows by a second.' },
        { text: 'Rerank more candidates, and still send 8.', why: 'Scoring 60 candidates costs a tenth of a cent and 240 ms, and the prompt stays short.' },
        { text: 'Use the large model.', why: 'It would read the same 8 passages, and the answer isn’t in them.' },
      ],
      answer: 1,
      step: 'build',
    },
    {
      id: 'diagnose',
      prompt: 'Users report a wrong answer. What do you check first?',
      options: [
        { text: 'Whether the right passage was among those sent to the model.', why: 'It splits the problem in two. If it wasn’t, fix search. If it was, fix the prompt or the model.' },
        { text: 'Whether a larger model answers correctly.', why: 'If the passage was missing, a larger model only writes a more convincing mistake.' },
        { text: 'Whether the temperature is too high.', why: 'It changes wording. It rarely explains a wrong fact.' },
      ],
      answer: 0,
      step: 'break',
    },
  ],
  reference: {
    parts: ['ui', 'api', 'index', 'model', 'ingest', 'rewriter', 'filter', 'reranker', 'checker', 'evals'],
    settings: { 'index.search': 'both', 'model.tier': 'small', 'ingest.when': 'events', 'filter.where': 'inside' },
    dials: { candidates: 60, passages: 8 },
  },
  reasons: [
    { title: 'Wide search, narrow prompt', text: 'Search is cheap, so fetch 60. Tokens are not, so send 8. The reranker makes that possible.' },
    { title: 'Permissions inside the query', text: 'It is the only place where they are both safe and free of lost results.' },
    { title: 'Small model', text: 'With the right passage in front of it, answering is reading comprehension. The budget is better spent on search.' },
    { title: 'No answer cache', text: 'Sharing answers between people undoes the permission filter. If you need one, make the reader’s groups part of the key.' },
  ],
  atTenTimes: [
    'Store smaller vectors, and split the index by department so that most queries touch one part.',
    'Add a sentence of context to each passage before embedding it, so that “it rose 3%” says what rose.',
    'Let an agent search several times for the few questions one search can’t answer.',
  ],
  code: {
    file: 'searchPassages.ts',
    intro: 'Both searches in Postgres with pgvector, filtered by the reader’s groups and merged by rank.',
    source,
  },
  sources: [
    { title: 'Contextual retrieval, with measured gains from each step, Anthropic', url: 'https://www.anthropic.com/engineering/contextual-retrieval' },
  ],
  video: {
    id: 'TRjq7t2Ms5I',
    title: 'Building Production-Ready RAG Applications',
    by: 'Jerry Liu, LlamaIndex',
    length: '19 min',
    why: 'Why simple RAG fails, and the order in which to fix it.',
  },
}
