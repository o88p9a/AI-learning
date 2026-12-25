import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { EXAMPLES } from '../examples'
import { Source } from '../parts'
import { ChunkPlayground, ContextFigure, ExtractFigure, MapFigure, RecordFigure, SizeFigure, SyncFigure } from './figures'
import { QUESTIONS } from './questions'

export default function RagChunking() {
  return (
    <LessonPage
      id="rag-chunking"
      hero={
        <>
          <p>
            Search does not return documents. It returns pieces of them, and you decide where the cuts
            go. Change the size and watch sentences survive or break.
          </p>
          <ChunkPlayground />
        </>
      }
      tldr="Before anything can be searched, documents are turned into clean text, cut into chunks, converted to vectors and stored with their details."
      example="A 40-page PDF becomes about 80 chunks of 250 words. A question then finds the two that matter."
      questions={QUESTIONS}
    >
      <Section
        id="extract"
        tldr="Extraction turns files into text. If it scrambles the text, every later step works on scrambled text."
        example="A price table read line by line becomes a list of names followed by a list of numbers."
        figures={<ExtractFigure />}
      >
        <p>
          A PDF describes where letters go on a page, not what they mean. Tables, columns and footnotes
          are where simple tools fail.
        </p>
        <p>
          Read twenty extracted pages yourself. It is dull, and it often finds the largest problem in
          the whole system.
        </p>
      </Section>

      <Section
        id="split"
        tldr="Small chunks are precise but can cut an answer in half. Large ones keep it whole but bury it. Aim for one complete thought per chunk."
        example="A good chunk is one section of a help page: its heading and the two paragraphs under it."
        figures={
          <>
            <SizeFigure />
            <CodeExample title="Two ways to split" samples={EXAMPLES.chunk} />
          </>
        }
      >
        <p>
          Start with recursive splitting at 200 to 400 tokens. It breaks at headings and paragraphs
          first, and inside a sentence only when it has to.
        </p>
        <p>
          Overlap repeats the end of one chunk at the start of the next. It protects sentences on a cut,
          but stores and returns text twice.
        </p>
        <p>
          You can also search small and read large: match on single paragraphs, then hand the model the
          whole section around the match.
        </p>
      </Section>

      <Section
        id="context"
        tldr="A chunk is read without the page around it. Add a line that says where it comes from before you index it."
        example="“It ends on the same day” becomes useful once the chunk says it is about extra storage."
        figures={
          <>
            <ContextFigure />
            <CodeExample title="Adding context with a model" samples={EXAMPLES.contextualize} />
          </>
        }
      >
        <p>
          Words like “it”, “the plan” and “last quarter” point at text that is now in another chunk. The
          title and heading fix most of this for free.
        </p>
        <p>
          Going further, a small model can write a sentence or two per chunk. Anthropic calls this{' '}
          <Source href="https://www.anthropic.com/engineering/contextual-retrieval">contextual retrieval</Source>.
          In its tests, it cut failed searches by 49% together with keyword search, and by 67% with
          reranking on top.
        </p>
      </Section>

      <Section
        id="embed"
        tldr="An embedding model turns text into a list of numbers, so that texts with similar meaning get similar numbers. Search then means: find the closest ones."
        example="“Reimburse me” and “Refunds” share no words, but their vectors point the same way."
        figures={
          <>
            <MapFigure />
            <CodeExample title="Exact vector search" samples={EXAMPLES.vectorSearch} />
          </>
        }
      >
        <p>
          Closeness is usually measured as cosine similarity, the angle between two vectors. 1 means the
          same direction. The scores only rank results. 0.8 in one model does not mean the same as 0.8 in
          another.
        </p>
        <p>
          The model learned what counts as similar from pairs of texts. It knows everyday language well
          and your product names not at all.
        </p>
        <p>
          <a href="#/tokens-and-embeddings">Tokens and embeddings</a> explains where these numbers come
          from.
        </p>
      </Section>

      <Section
        id="record"
        tldr="Save the text, its source, its permissions and its version next to the vector. You will need all of them later."
        example="Without a permissions field, search cannot keep the salary sheet away from everyone."
        figures={
          <>
            <RecordFigure />
            <CodeExample title="A table for chunks" samples={EXAMPLES.schema} />
          </>
        }
      >
        <p>
          A field is easy to add before you index a million chunks and tedious after. Click each one to
          see what it is for.
        </p>
      </Section>

      <Section
        id="sync"
        tldr="The index is a copy, so it goes stale. Compare fingerprints, embed only what changed, and delete what is gone."
        example="Someone fixes a typo on one page out of 5,000. One chunk is embedded again, not all of them."
        figures={
          <>
            <SyncFigure />
            <CodeExample title="Planning an update" samples={EXAMPLES.sync} />
          </>
        }
      >
        <p>
          React to change events from the source where you can, and run a full comparison every night to
          catch the ones that were missed.
        </p>
        <p>
          Watch the delay between an edit and its appearance in search. Users notice it before your
          dashboards do.
        </p>
      </Section>
    </LessonPage>
  )
}
