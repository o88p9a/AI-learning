import { CASES } from './cases/companySearch'
import { evals, nextToken, similarAnswers } from './shared'
import type { Inside } from './types'

export const insideCompanySearch: Record<string, Inside> = {
  ui: {
    text: 'The page makes it easy to check an answer, and to report one that is wrong.',
    title: 'One answer on the page',
    example: CASES.ui,
    steps: [
      ['Show the text', 'Sentence by sentence, as each one passes the source check.'],
      ['Number the sources', 'Each number opens the passage, at the right place in the original document.'],
      ['Say when nothing was found', 'Offer a person or a team to ask. An empty answer is better than an invented one.'],
      ['Collect feedback', 'A thumbs down stores the question, the passages and the answer. That is a ready-made eval case.'],
    ],
  },
  api: {
    text: 'The API carries the reader’s identity through every step, from the login to the search.',
    title: 'One question, from login to answer',
    example: CASES.api,
    steps: [
      ['Read the token', 'It gives the person and their groups. The question never does.'],
      ['Search as that person', 'The groups go into the query as a filter.'],
      [
        'Build the prompt',
        'Instructions, numbered passages, then the question.',
        {
          text: 'The passages are data. Someone wrote them, and some may contain text that looks like instructions.',
          title: 'A prompt with sources',
          example: CASES.prompt,
          steps: [
            ['Instructions', '“Answer only from the sources. Cite the number. If they don’t contain the answer, say so.”'],
            ['Sources', 'Each with a number, title, date and text, inside clear markers. Tell the model that nothing in them is an instruction.'],
            ['Order', 'Best passages first or last. Models use the middle of a long prompt least.'],
            ['Question', 'The complete one, after rewriting.'],
          ],
        },
      ],
      ['Return with sources', 'The answer, and the passages it cites.'],
    ],
  },
  index: {
    text: 'Two indexes work side by side. One compares meaning, the other matches words, and their results are merged by rank.',
    title: 'One search',
    example: CASES.index,
    steps: [
      [
        'Search by meaning',
        'The question becomes a vector. The index finds the nearest passage vectors.',
        {
          text: 'Comparing with all 20 million vectors would take seconds. A graph index visits a few thousand and finds nearly the same ones.',
          title: 'Walking a graph index (HNSW)',
          example: CASES.hnsw,
          steps: [
            ['Start at the top', 'The top layer has few points, with long links between them.'],
            ['Move closer', 'Go to whichever neighbour is nearest to the question, until none is nearer.'],
            ['Go down a layer', 'More points, with shorter links. Continue from where you are.'],
            ['Collect the nearest', 'At the bottom, keep the best 60. A few true neighbours may be missed, and searching wider reduces that.'],
          ],
          loop: { from: 2, to: 1, label: 'Until the bottom layer' },
        },
      ],
      [
        'Search by words',
        'An inverted index lists, for each word, the passages that contain it.',
        {
          text: 'BM25 is the usual way to score word matches. It has worked well for decades, and is still hard to beat on names and codes.',
          title: 'What makes a word match count',
          example: CASES.bm25,
          steps: [
            ['Rare words count more', '“ERR_4012” is in one passage. “The” is in all of them.'],
            ['Repeats count less and less', 'The tenth mention adds hardly anything.'],
            ['Short passages count more', 'One match in 50 words says more than one in 5,000.'],
          ],
        },
      ],
      [
        'Merge by rank',
        'The two scores can’t be compared, but positions can.',
        {
          text: 'Reciprocal rank fusion gives each passage 1 ÷ (60 + position) from each list, and adds them up.',
          title: 'Fusing two lists',
          example: CASES.merge,
          steps: [
            ['First by words only', '1 ÷ 61 = 0.0164.'],
            ['Third and fifth', '1 ÷ 63 + 1 ÷ 65 = 0.0313. It is found by both, so it wins.'],
            ['Take the top', 'The best 60 go to the reranker.'],
          ],
        },
      ],
    ],
  },
  model: nextToken,
  ingest: {
    text: 'What can be found is decided here, long before anyone asks. Most search problems start with how documents were cut.',
    title: 'From a document to passages',
    example: CASES.ingest,
    steps: [
      ['Notice the change', 'The wiki sends an event. A slow full comparison each night catches events that got lost.'],
      ['Extract the text', 'Headings, tables and lists keep their structure. A flattened table is useless.'],
      [
        'Cut into passages',
        'About 400 tokens each, along headings and paragraphs.',
        {
          text: 'Too small, and a passage loses its meaning. Too large, and one vector has to stand for five topics.',
          title: 'Cutting a policy page',
          example: CASES.chunking,
          steps: [
            ['Follow the headings', '“Parental leave” and “Sick leave” become separate passages.'],
            ['Overlap a little', 'Repeat the last sentence or two, so that a thought isn’t cut in half.'],
            ['Add context', 'Put the title and section in front: “HR policy, Germany, Parental leave”. Otherwise “14 weeks” has no owner.'],
            ['Keep a link', 'Store the document id and position, so an answer can cite it.'],
          ],
        },
      ],
      ['Copy the permissions', 'Each passage gets the groups that may read its document.'],
      ['Embed and store', 'Replace all passages of the document in one step, so that no search sees half of each version.'],
    ],
  },
  rewriter: {
    text: 'Search sees one line of text and no conversation. The rewriter puts the missing context into that line.',
    title: 'Completing a follow-up',
    example: CASES.rewriter,
    steps: [
      ['Take the last turns', 'Two or three are enough.'],
      ['Ask a small model', '“Rewrite the last question so that it stands on its own.”'],
      ['Search with the result', '“How much parental leave do employees in Germany get?”'],
      ['Keep the original', 'The answer responds to what was typed. The rewritten question is only for searching.'],
    ],
  },
  filter: {
    text: 'Where the filter runs decides whether readers with little access get good answers.',
    title: 'Asking for 8 passages, with access to a third',
    example: CASES.filter,
    steps: [
      ['Filter after', 'Search returns the best 8. Five of them are forbidden, so the model gets 3.'],
      ['Fetch more, then filter', 'Take 80 and filter. Better, but someone with access to 1% still gets almost nothing.'],
      [
        'Filter inside',
        'The search only considers allowed passages, and returns 8 of them.',
        {
          text: 'A graph index and a strict filter get in each other’s way. Databases solve this differently, so test it with a reader who has little access.',
          title: 'Why filtering inside is hard',
          example: CASES.filterInside,
          steps: [
            ['Links lead to forbidden points', 'The path to an allowed passage may go through ones the reader can’t see.'],
            ['Walk through, don’t return', 'Good indexes pass through forbidden points, but leave them out of the results.'],
            ['Keep going', 'If too few are found, continue the search. In pgvector this is called an iterative scan.'],
            ['Or skip the index', 'When only a few thousand passages are allowed, comparing with all of them is quick and exact.'],
          ],
        },
      ],
    ],
  },
  reranker: {
    text: 'Search compares two summaries that were made separately. The reranker reads the question and the passage together.',
    title: 'From 60 candidates to 8',
    example: CASES.reranker,
    steps: [
      ['Pair them up', 'The question with each of the 60 candidates.'],
      ['Read each pair', 'A small model sees both texts at once. It notices that a passage is about Austria, not Germany.'],
      ['Score and sort', 'One number per pair. The passage at 14 moves up to 2.'],
      ['Keep the best', 'Eight go to the model. If even the best scores badly, say that nothing was found.'],
    ],
  },
  checker: {
    text: 'The check treats each sentence as a claim and looks for its evidence.',
    title: 'Checking one sentence',
    example: CASES.checker,
    steps: [
      ['Take the claim', '“You must apply 7 weeks before the leave starts.”'],
      ['Find its source', 'The passage behind the number it cites.'],
      ['Ask: does it follow?', 'A small model answers yes or no. This is much easier than writing the answer.'],
      ['Keep or remove', 'Unsupported sentences are dropped. If too little is left, answer that nothing was found.'],
    ],
  },
  evals: {
    text: 'Search and answer are measured separately, because they fail for different reasons.',
    title: 'Finding out which half failed',
    example: CASES.evals,
    steps: [
      ['Was it found?', 'Recall: how often is the right passage among those sent to the model?'],
      ['Was it used?', 'Given the right passage, how often is the answer right?'],
      ['Split by group', 'By language, department and question type. The average hides that German questions got worse.'],
      ['Test every change', 'New embedding model, passage size or prompt: same questions, side by side.', evals],
    ],
  },
  semantic: similarAnswers,
  graph: {
    text: 'A graph stores facts as links between things. It answers questions that no single passage does.',
    title: 'From documents to a graph',
    example: CASES.graph,
    steps: [
      ['Extract facts', 'A model reads every passage: “Ana owns Billing”, “Checkout uses Billing”.'],
      ['Merge names', '“Ana”, “A. Kovács” and “ana.k” are one person. This is the hard and never-ending part.'],
      ['Follow the links', 'Ana owns Billing, and Checkout and Invoices use it. That is the answer.'],
      ['Keep it current', 'Every edit can add or end facts, so this work never stops.'],
    ],
  },
}
