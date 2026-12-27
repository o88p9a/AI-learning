import { CASES } from './cases'
import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Flow, LessonLink } from '../ui'
import { AnalogyFigure, AngleFigure, BankFigure, LookupFigure, SearchFigure, WordMap } from './figures'
import { QUESTIONS } from './questions'
import similarityPy from './similarity.py?raw'
import similarityTs from './similarity.ts?raw'

export default function Embeddings() {
  return (
    <LessonPage
      id="embeddings"
      hero={
        <>
          <p>
            Nobody told a computer that Paris belongs near London, or that a server is like a database.
            It worked that out from which words appear in similar sentences. Select a word.
          </p>
          <WordMap />
        </>
      }
      tldr={
        <>
          An embedding is a list of numbers that stands for a piece of text. Texts with similar meaning
          get similar lists, so a computer can compare meaning with arithmetic.
        </>
      }
      example={
        <>
          On a city map, two numbers place each café, and close numbers mean close cafés. An embedding is
          the same idea with hundreds of numbers instead of two.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="lookup"
        tldr={
          <>
            The model has a big table with one row per token. A token number selects its row, and that row
            is where all further calculation starts.
          </>
        }
        example={<>GPT-2’s table has 50,257 rows of 768 numbers. That is 39 million of its 124 million parameters.</>}
        figures={<LookupFigure />}
      >
        <p>
          In code it is just <code>table[tokenId]</code>. The rows start random, and training moves them,
          a little at a time, to wherever they make predictions better.
        </p>
        <p>
          Token number 976 is not “more” than 975. The numbers are only labels, and the row gives them
          content.
        </p>
      </Section>

      <Section
        id="similarity"
        tldr={
          <>
            Treat each list as an arrow. Cosine similarity measures the angle between two arrows: 1 for the
            same direction, 0 for unrelated.
          </>
        }
        example={<>In the map above, server and software score higher together than server and coffee.</>}
        figures={
          <>
            <AngleFigure />
            <CodeExample
              title="Find the closest vectors"
              samples={[
                { language: 'TypeScript', code: similarityTs },
                { language: 'Python', code: similarityPy },
              ]}
            />
          </>
        }
      >
        <p>
          Words end up close when they are used in similar ways. That includes opposites: “happy” and
          “sad” fit the same sentences, so they are neighbours. Similar does not mean the same.
        </p>
        <p>
          Scores only make sense within one embedding model. A 0.6 from one can be a stronger match than
          a 0.8 from another, so choose thresholds by testing.
        </p>
      </Section>

      <Section
        id="directions"
        tldr={
          <>
            The step from one vector to another can stand for a relationship, and the same step can work
            for other words.
          </>
        }
        example={<>paris − france + japan lands closest to tokyo.</>}
        figures={<AnalogyFigure />}
      >
        <p>
          This is one reason the lists are long. Hundreds of dimensions leave room for many independent
          directions, such as tense, gender, formality or topic.
        </p>
        <p>Vectors learn whatever is in the text, including its biases. Try the doctor example.</p>
      </Section>

      <Section
        id="context"
        tldr={
          <>
            The table gives “bank” one row, whatever the sentence. The model’s layers then mix in the
            surrounding words, so the vector comes to mean this particular bank.
          </>
        }
        example={
          <>
            In “the boat drifted to the river bank”, the word “river” pulls the vector away from finance.
          </>
        }
        figures={<BankFigure />}
      >
        <p>
          The mixing is done by <LessonLink id="attention">attention</LessonLink>. Older methods such as
          word2vec and GloVe stop at the table, so all meanings of a word share one point.
        </p>
      </Section>

      <Section
        id="search"
        tldr={
          <>
            An embedding model turns a whole sentence or page into one vector. Search then means finding the
            stored vectors closest to the question.
          </>
        }
        example={<>“I forgot my login” finds “Reset your password”, though they share no word that matters.</>}
        figures={
          <>
            <SearchFigure />
            <Flow
              title="From documents to results"
              example={CASES.documentsToResults}
              steps={[
                ['Passages', 'Split documents into passages small enough to be about one thing.', 'One vector has to stand for the whole passage. If it covers five topics, the vector is a blur of all five and matches none of them well. Headings and paragraphs are good places to cut.', { in: 'Documents', out: 'Short texts, each about one thing', risk: 'a passage says “it” and nobody knows what “it” is' }],
                ['Embedding model', 'A separate, smaller model that returns one vector per passage. You can call it through an API or run it yourself.', 'It is often a transformer too, but its output is one vector instead of a next token. Many have a separate mode for questions and for documents. Mixing them up makes results worse without any error.', { in: 'A passage', out: 'A vector', cost: 'One call per passage, usually far cheaper than writing text' }],
                ['Vector store', 'Keeps each vector next to its text. A Postgres extension such as pgvector is enough for many apps.', 'Comparing with every vector is fine for thousands of passages. For millions, an index such as HNSW links each vector to near neighbours and hops towards the best match. It is much faster and can miss a few results.', { in: 'Vectors with their text', out: 'A place to search', cost: 'Storage grows with the length of the vectors' }],
                ['Embed the question', 'Use the same model. If you change models, you have to embed every document again.', 'For a switch without downtime, fill a second column with the new vectors, compare the results on real questions, then change the queries over.', { in: 'What the user asked', out: 'A vector from the same model', cost: 'One call for each question', risk: 'the documents were embedded with another model' }],
                ['Closest passages', 'Return the best few. A language model can then answer from them, which is RAG.', <p key="m">Vector search is weak on exact terms such as error codes and part numbers. Combining it with keyword search covers both. <LessonLink id="rag" optional>Continue with RAG.</LessonLink></p>, { in: 'The question’s vector', out: 'The best few passages', risk: 'nothing fits, and the least bad passages come back anyway' }],
              ]}
            />
          </>
        }
      >
        <p>
          Meaning-based search misses exact strings such as error codes and part numbers, so it is often
          combined with keyword search. <LessonLink id="rag" optional>The RAG lessons continue from here.</LessonLink>
        </p>
      </Section>
    </LessonPage>
  )
}
