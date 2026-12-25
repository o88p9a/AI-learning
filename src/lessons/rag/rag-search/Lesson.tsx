import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { EXAMPLES } from '../examples'
import { Source } from '../parts'
import { Bm25Figure, DuelHero, EncoderFigure, FunnelFigure, FusionFigure, InvertedFigure, RerankFigure, RewriteFigure } from './figures'
import { QUESTIONS } from './questions'

export default function RagSearch() {
  return (
    <LessonPage
      id="rag-search"
      hero={
        <>
          <p>
            One search matches words, the other matches meaning. Each fails where the other succeeds.
            Pick a question and compare.
          </p>
          <DuelHero />
        </>
      }
      tldr="Run a keyword search and a vector search side by side, merge the two lists, then let a slower and more accurate model sort the best candidates."
      example="“What does E4017 mean?” needs the exact code. “How do I get my money back?” needs the meaning. Hybrid search handles both."
      questions={QUESTIONS}
    >
      <Section
        id="inverted"
        tldr="An inverted index lists, for every word, the passages that contain it. Looking up a word is instant, however large the collection."
        example="It is the index at the back of a book: “billing, pages 2 and 3”."
        figures={<InvertedFigure />}
      >
        <p>
          Search engines have worked this way for decades. It is cheap, exact and easy to explain: a
          passage was found because it contains the word.
        </p>
        <p>
          Its weakness is just as plain. “Reimbursement” does not find “refund”. That gap is what vector
          search fills.
        </p>
      </Section>

      <Section
        id="bm25"
        tldr="BM25 ranks the matches. Rare words count more, repeats count less and less, and long passages are discounted."
        example="In “what does E4017 mean”, almost all points come from “E4017”, because nearly every passage lacks it."
        figures={
          <>
            <Bm25Figure />
            <CodeExample title="A keyword index with BM25" samples={EXAMPLES.bm25} />
          </>
        }
      >
        <p>
          BM25 dates from the 1990s, needs no training, and is still hard to beat on names, codes and
          technical terms. Always test it before you decide that you need something newer.
        </p>
      </Section>

      <Section
        id="hybrid"
        wide
        tldr="Run both searches and merge the lists by position. A passage that ranks well in both rises to the top."
        example="Third place in both lists beats first place in only one."
        figures={
          <>
            <FusionFigure />
            <CodeExample title="Rank fusion" samples={EXAMPLES.rrf} />
            <CodeExample title="Hybrid search in one Postgres query" samples={EXAMPLES.hybrid} />
          </>
        }
      >
        <p>
          The usual method is reciprocal rank fusion (RRF). It adds 1 ÷ (k + position) from each list. The
          value k = 60 comes from the{' '}
          <Source href="https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf">2009 paper</Source>, which
          found that the exact choice matters little.
        </p>
      </Section>

      <Section
        id="rerank"
        tldr="Embeddings judge a passage before the question is known. A reranker reads both together, so it can tell “about signing in” from “helps someone who cannot sign in”."
        example="Vector search reads the job title on a CV. A reranker holds the interview."
        figures={
          <>
            <EncoderFigure />
            <RerankFigure />
          </>
        }
      >
        <p>
          Adding a reranker is often the largest single improvement for the least work. You send it a
          question and a list of passages, and it returns scores.
        </p>
        <p>
          Its scores are also more useful than vector similarity for deciding whether anything relevant
          was found at all. Set the limit using your own questions.
        </p>
      </Section>

      <Section
        id="funnel"
        tldr="Each stage reads fewer passages more carefully. The first must not lose the right passage. The last must put it on top."
        example="A recruiter skims 1,000 applications, reads 100, and interviews 10."
        figures={<FunnelFigure />}
      >
        <p>
          So measure the stages differently: for the first, whether the right passage is anywhere in the
          list. For the last, how high it ranks.
        </p>
      </Section>

      <Section
        id="rewrite"
        wide
        tldr="People type fragments, follow-ups and several questions at once. Turning them into one clear question per search can help more than a better index."
        example="“How long do I have?” becomes “How long do I have to return an annual plan?”"
        figures={<RewriteFigure />}
      >
        <p>
          Everything here costs a model call before search starts, so use it where it pays. Follow-ups in
          a conversation always need it.
        </p>
      </Section>
    </LessonPage>
  )
}
