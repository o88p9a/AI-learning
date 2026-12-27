import { CASES } from './cases'
import { FlowDiagram, type FlowNode } from '../../components/FlowDiagram'

/** The two pipelines of a RAG system. Every step opens into its own smaller diagram. */

export const INDEX_STEPS: readonly FlowNode[] = [
  {
    id: 'extract',
    label: 'Extract text',
    facts: {
      in: 'PDFs, web pages, tickets',
      out: 'Text with its headings and tables',
      risk: 'a table turns into a line of loose numbers',
    },
    detail: (
      <p>
        Turn PDFs, web pages and tickets into clean text, and keep headings and tables. Files go in,
        structured text comes out.
      </p>
    ),
    more: (
      <>
        <FlowDiagram
          title="Inside extraction"
          example={CASES.extraction}
          steps={[
            { id: 'detect', label: 'Detect the type', detail: <p>A web page, a digital PDF and a scanned PDF need different tools. A scan holds no text at all, only pictures of it.</p> },
            { id: 'read', label: 'Read the layout', detail: <p>Find columns, headings, tables and reading order. Scans go through text recognition (OCR) or a vision model.</p> },
            { id: 'clean', label: 'Remove the noise', detail: <p>Menus, page numbers and cookie banners repeat on every page. Left in, they show up in thousands of chunks and pollute search.</p> },
            { id: 'convert', label: 'Write Markdown', detail: <p>Markdown keeps headings, lists and tables in a form that both your splitter and the model understand.</p> },
          ]}
        />
        <p>
          Errors made here travel through every later step, and nothing downstream can repair them.
          Read a sample of extracted pages yourself before tuning anything else.
        </p>
        <p><a href="#/rag-chunking/extract">See a table go wrong</a></p>
      </>
    ),
  },
  {
    id: 'chunk',
    label: 'Split into chunks',
    facts: {
      in: 'One long text',
      out: 'Passages, each with its title and heading',
      risk: 'a rule and its exception end up in different chunks',
    },
    detail: (
      <p>
        Cut long documents into passages of a few hundred tokens. A chunk is what search returns, so
        it should make sense alone.
      </p>
    ),
    more: (
      <>
        <FlowDiagram
          title="Inside splitting"
          example={CASES.splitting}
          steps={[
            { id: 'headings', label: 'Split at headings', detail: <p>Sections are the natural units. Many are already small enough.</p> },
            { id: 'smaller', label: 'Split what is too long', detail: <p>Try paragraphs, then sentences, then words, until each piece fits the size limit.</p> },
            { id: 'merge', label: 'Merge what is too short', detail: <p>A line of eight words matches little. Join it with its neighbour.</p> },
            { id: 'context', label: 'Add the surroundings', detail: <p>Put the document title and section heading in front, so “it” and “the plan” have something to refer to.</p> },
          ]}
        />
        <p><a href="#/rag-chunking/split">Try different chunk sizes</a></p>
      </>
    ),
  },
  {
    id: 'embed',
    label: 'Embed',
    facts: {
      in: 'A passage',
      out: 'A list of numbers that stands for its meaning',
      cost: 'Every passage once, and all of them again when you change the model',
      risk: 'questions and passages go through different models',
    },
    detail: (
      <p>
        A small model turns each chunk into a vector, a list of about 1,000 numbers that places it by
        meaning. Similar passages get similar vectors.
      </p>
    ),
    more: (
      <>
        <FlowDiagram
          title="Inside an embedding model"
          example={CASES.embedding}
          steps={[
            { id: 'tokens', label: 'Tokens', detail: <p>The chunk is split into tokens, just as a chat model would do. Text beyond the model’s limit is usually cut off without an error.</p> },
            { id: 'layers', label: 'Transformer layers', detail: <p>Each token collects information from the others, so “bank” near “river” ends up different from “bank” near “loan”.</p> },
            { id: 'pool', label: 'Pool into one', detail: <p>The token vectors are averaged, or one special token is used, to get a single vector for the whole chunk.</p> },
            { id: 'normalise', label: 'Scale to length 1', detail: <p>With all vectors the same length, multiplying two of them and adding up gives the cosine similarity directly.</p> },
          ]}
        />
        <p>
          Questions and passages must go through the same model. Some models want a short prefix that
          says which of the two a text is.
        </p>
        <p><a href="#/rag-chunking/embed">Compare vectors yourself</a></p>
      </>
    ),
  },
  {
    id: 'store',
    label: 'Store and index',
    facts: {
      in: 'Vectors, text, source, date, who may read it',
      out: 'A search that answers in milliseconds',
      cost: 'Memory, above all for the vectors',
      risk: 'a deleted document stays in the index',
    },
    detail: (
      <p>
        Save the text, the vector, a word index and details such as who may read it. An index makes
        search fast.
      </p>
    ),
    more: (
      <>
        <FlowDiagram
          title="What gets written for one chunk"
          example={CASES.written}
          steps={[
            [
              { id: 'text', label: 'Text and title', detail: <p>This is what goes in the prompt later. The vector cannot be turned back into it reliably.</p> },
              { id: 'words', label: 'Word index', detail: <p>Maps each word to the chunks that contain it, for exact matches such as error codes.</p> },
              { id: 'graph', label: 'Vector index', detail: <p>Links each vector to its neighbours, so a search visits hundreds of them instead of millions.</p> },
              { id: 'meta', label: 'Details', detail: <p>Source, date, permissions, a hash of the content, and the embedding model’s name.</p> },
            ],
          ]}
        />
        <p>
          One database can hold all four. Postgres does, with the pgvector extension and its built-in
          text search.
        </p>
        <p><a href="#/rag-indexes">Look inside a vector index</a></p>
      </>
    ),
  },
]

/** What a step opens into, for reuse in other diagrams. */
export const inside = (id: string) => [...INDEX_STEPS, ...QUERY_STEPS].find((step) => step.id === id)?.more

export const QUERY_STEPS: readonly FlowNode[] = [
  {
    id: 'question',
    label: 'Question',
    facts: {
      in: 'The last message and who sent it',
      out: 'A question that stands alone',
      risk: '“and for monthly plans?” is searched word for word',
    },
    detail: <p>Often rewritten first. “And for monthly plans?” means nothing without the conversation before it.</p>,
    more: (
      <>
        <FlowDiagram
          title="Preparing the question"
          example={CASES.question}
          steps={[
            { id: 'who', label: 'Identify the user', detail: <p>Take the user’s groups from the signed-in session, never from the message.</p> },
            { id: 'rewrite', label: 'Rewrite it', detail: <p>A small model turns the last message into a question that stands alone: “Can monthly plans be refunded?”</p> },
            { id: 'route', label: 'Decide where to look', detail: <p>Some messages need no search (“thanks!”), and some need a database query instead of documents.</p> },
          ]}
        />
        <p><a href="#/rag-search/rewrite">Compare ways to rewrite a question</a></p>
      </>
    ),
  },
  {
    id: 'search',
    label: 'Search',
    facts: {
      in: 'The question and the user’s groups',
      out: 'About 100 candidates',
      risk: 'the right passage is not in the list. No later step can bring it back',
    },
    detail: <p>Look the question up by words and by meaning, limited to documents this user may read. Keep about 100 candidates.</p>,
    more: (
      <>
        <FlowDiagram
          title="Inside hybrid search"
          example={CASES.hybrid}
          steps={[
            { id: 'filter', label: 'Permissions', detail: <p>Both searches only look at chunks the user may read.</p> },
            [
              { id: 'keyword', label: 'Keyword search', detail: <p>Finds exact words: names, codes and part numbers.</p> },
              { id: 'vector', label: 'Vector search', detail: <p>Finds the same meaning in other words.</p> },
            ],
            { id: 'fuse', label: 'Merge the lists', detail: <p>Rank fusion adds up points for each position, so a passage that does well in both lists rises.</p> },
          ]}
        />
        <p><a href="#/rag-search">Run both searches side by side</a></p>
      </>
    ),
  },
  {
    id: 'rerank',
    label: 'Rerank',
    facts: {
      in: 'Question and candidates',
      out: 'The best 5 to 20',
      cost: 'Often the slowest step before the answer',
      risk: 'it gets too few candidates to choose from',
    },
    detail: <p>A slower, more accurate model scores each candidate against the question. Keep the best 5 to 20.</p>,
    more: (
      <>
        <FlowDiagram
          title="Inside reranking"
          example={CASES.reranking}
          steps={[
            { id: 'pair', label: 'Pair them up', detail: <p>Question and passage are joined into one text, once per candidate.</p> },
            { id: 'read', label: 'Read both together', detail: <p>Attention runs across the two, so the model can check whether this passage answers this question.</p> },
            { id: 'score', label: 'Score and sort', detail: <p>Each pair gets one number. Sort by it, and drop the passages below a minimum.</p> },
          ]}
        />
        <p><a href="#/rag-search/rerank">See why it is more accurate</a></p>
      </>
    ),
  },
  {
    id: 'prompt',
    label: 'Build the prompt',
    facts: {
      in: 'Passages with their ids',
      out: 'One prompt',
      cost: 'Every passage adds input tokens',
      risk: 'text inside a passage is taken for an instruction',
    },
    detail: <p>Instructions, the chosen passages with their ids, then the question.</p>,
    more: (
      <>
        <FlowDiagram
          title="Inside prompt building"
          example={CASES.promptBuilding}
          steps={[
            { id: 'dedupe', label: 'Remove repeats', detail: <p>Overlapping chunks and copied pages waste space and make one source look like several.</p> },
            { id: 'budget', label: 'Fit the budget', detail: <p>Stop adding passages when the token limit you set is reached, not when the model’s window is full.</p> },
            { id: 'mark', label: 'Mark each source', detail: <p>Give every passage an id and clear borders, so that it can be cited and not mistaken for instructions.</p> },
          ]}
        />
        <p><a href="#/rag-answers/prompt">Take a prompt apart</a></p>
      </>
    ),
  },
  {
    id: 'answer',
    label: 'Answer and cite',
    facts: {
      in: 'The prompt',
      out: 'An answer with source ids',
      cost: 'Most of the price of a question',
      risk: 'it cites a passage that does not say this',
    },
    detail: <p>The model answers from the passages and names the ones it used, so a reader can check.</p>,
    more: (
      <>
        <FlowDiagram
          title="After the prompt is sent"
          example={CASES.afterPrompt}
          steps={[
            { id: 'stream', label: 'Stream the answer', detail: <p>Show words as they arrive. People wait more easily once something appears.</p> },
            { id: 'check', label: 'Check citations', detail: <p>Confirm that every cited id was really in the prompt, and turn it into a link.</p> },
            { id: 'log', label: 'Log everything', detail: <p>Question, passage ids, scores, model version and answer. Without these you cannot explain a bad answer later.</p> },
          ]}
        />
        <p><a href="#/rag-answers/cite">Spot a claim without support</a></p>
      </>
    ),
  },
]
