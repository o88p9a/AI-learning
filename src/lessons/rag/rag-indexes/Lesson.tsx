import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { EXAMPLES } from '../examples'
import { Source } from '../parts'
import { ChooseIndexFigure, ExactFigure, FilterFigure, HnswFigure, IndexHero, IvfFigure, MemoryFigure, QuantizeFigure } from './figures'
import { QUESTIONS } from './questions'

export default function RagIndexes() {
  return (
    <LessonPage
      id="rag-indexes"
      hero={
        <>
          <p>
            Every dot is a stored passage, and the cross is a question. An index finds the closest dots
            without looking at most of them.
          </p>
          <IndexHero />
        </>
      }
      tldr="A vector index organises vectors in advance so that a search can skip nearly all of them. The price is that it sometimes misses a close one."
      example="Looking for a café, you walk to the right neighbourhood and look around. You do not check every street in the country."
      questions={QUESTIONS}
    >
      <Section
        id="exact"
        tldr="The simplest search compares the question with every vector. It never misses, and its cost grows with every vector you add."
        example="10,000 vectors take about a millisecond. 100 million take about ten seconds on one core."
        figures={<ExactFigure />}
      >
        <p>
          A tree index, as used for numbers and dates, does not help. Vectors have hundreds of
          directions, and there is no single order to sort them by.
        </p>
        <p>
          So vector indexes are approximate. Recall says how good one is: the share of the truly closest
          vectors that it returned.
        </p>
      </Section>

      <Section
        id="hnsw"
        tldr="Every vector is linked to a few close ones. A search hops from neighbour to neighbour, always towards the question. Sparse upper layers make the first hops long."
        example="Travelling to a village: take a plane, then a train, then walk. Each layer covers shorter distances."
        figures={
          <>
            <HnswFigure />
            <CodeExample title="The HNSW search" samples={EXAMPLES.hnsw} />
            <Video
              id="QvKMwLjdK-s"
              title="HNSW for Vector Search Explained and Implemented with Faiss (Python)"
              author="James Briggs"
              start={521}
              why="Starts at how HNSW works, after the background on skip lists. Good if you want to see it built and tuned."
            />
          </>
        }
      >
        <p>
          HNSW stands for hierarchical navigable small world. It is the default choice in most vector
          databases.
        </p>
        <p>
          Always moving to the closest neighbour can end in a dead end. So the search keeps a list of the
          best candidates, <i>ef</i> of them, and goes on until none of them leads anywhere better. It can
          return at most ef results, so an ef below 5 cannot find all five.
        </p>
        <p>
          In the <Source href="https://arxiv.org/abs/1603.09320">original paper</Source>, the work grows
          roughly with the logarithm of the number of vectors. Ten times more data means a few more hops.
        </p>
      </Section>

      <Section
        id="ivf"
        tldr="Sort the vectors into groups in advance. At search time, open only the groups whose centre is closest to the question."
        example="To find a cookbook in a library, you go to the cooking shelf. You miss the one filed under travel."
        figures={
          <>
            <IvfFigure />
            <CodeExample title="Building and searching groups" samples={EXAMPLES.ivf} />
          </>
        }
      >
        <p>
          IVF stands for inverted file. It builds quickly and needs almost no extra memory, but at the
          same accuracy it is usually slower than HNSW.
        </p>
      </Section>

      <Section
        id="quantize"
        tldr="Quantization stores each vector in fewer bytes by rounding it. More vectors fit in memory, and the ranking gets a little less exact."
        example="Like saving a photo as a JPEG: a fraction of the size, and still easy to recognise."
        figures={
          <>
            <QuantizeFigure />
            <MemoryFigure />
            <CodeExample title="Product quantization" samples={EXAMPLES.quantize} />
          </>
        }
      >
        <p>
          Half precision is close to free and a sensible default. One byte per number costs a little
          accuracy. Below that, plan for a second pass with the original vectors.
        </p>
        <p>
          Some embedding models are trained so that you can also cut the vector short and keep, say, the
          first 256 numbers. Check that yours is one of them before you try.
        </p>
      </Section>

      <Section
        id="filter"
        tldr="If the index finds the 40 closest vectors and the filter then removes what the user may not read, few or none may be left."
        example="A customer who owns 1% of the vectors can expect 0.4 results out of 40."
        figures={<FilterFigure />}
      >
        <p>
          This often goes unnoticed, because it affects small customers and rare filters, and a test
          account usually sees everything.
        </p>
        <p>
          It is also a security question. The filter has to be part of the search itself, which{' '}
          <a href="#/rag-production/access">Evaluating and running RAG</a> explains.
        </p>
      </Section>

      <Section
        id="choose"
        tldr="Start without an index. Move to HNSW when exact search gets too slow. Think about anything else only when memory runs out."
        example="Most company knowledge bases have under a million chunks. Postgres with pgvector handles that on one machine."
        figures={<ChooseIndexFigure />}
      >
        <p>
          You rarely need a separate vector database at first. Keeping vectors next to your other data
          means one backup, one permission model and no syncing between two systems.
        </p>
        <p>
          The <Source href="https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index">Faiss guidelines</Source>{' '}
          and the <Source href="https://github.com/pgvector/pgvector">pgvector documentation</Source> give
          starting values for the settings.
        </p>
      </Section>
    </LessonPage>
  )
}
