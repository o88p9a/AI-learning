import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { EXAMPLES } from '../examples'
import { Source } from '../parts'
import { ChainFigure, ChooseFigure, IdeaFigure, KnowledgeFigure, OpenBook, PipelinesFigure } from './figures'
import { QUESTIONS } from './questions'

export default function Rag() {
  return (
    <LessonPage
      id="rag"
      hero={
        <>
          <p>
            Ask a language model about your own documents and it will guess. RAG looks up the relevant
            text first and hands it over with the question. Switch it on and off to see the difference.
          </p>
          <OpenBook />
        </>
      }
      tldr="RAG (retrieval-augmented generation) means: search your documents, put the best passages in the prompt, and let the model answer from them."
      example="It is an open-book exam. The student is the same, but may look things up in your book before answering."
      questions={QUESTIONS}
    >
      <Section
        id="problem"
        tldr="Training freezes a model’s knowledge. It has never seen private documents, it misses recent events, and it is unreliable on rare details."
        example="Ask about your refund policy and you get a typical refund policy, because typical text is what the model learned to produce."
        figures={
          <>
            <KnowledgeFigure />
            <Video
              id="T-D1OfcDW1M"
              title="What is Retrieval-Augmented Generation (RAG)?"
              author="IBM Technology"
              why="A short whiteboard explanation. Watch it if you prefer to hear the idea first."
            />
          </>
        }
      >
        <p>
          The model does not look anything up. It produces likely text, and when the fact is missing,
          likely text is still what comes out. That is a hallucination: fluent, confident and wrong.
        </p>
        <p>
          The <Source href="https://arxiv.org/abs/2005.11401">2020 paper that named RAG</Source>{' '}
          describes two kinds of memory. One is inside the model’s weights and hard to edit. The other
          is a searchable index outside it, which you can update, inspect and restrict.
        </p>
      </Section>

      <Section
        id="idea"
        wide
        tldr="Find passages that may hold the answer, add them to the prompt, and ask the model to answer from them."
        example="“How do I get my money back?” finds the page called Refunds. The model reads it and answers with your 30-day rule."
        figures={
          <>
            <IdeaFigure />
            <CodeExample title="Building the prompt" samples={EXAMPLES.prompt} />
          </>
        }
      >
        <p>
          All three steps are ordinary code that you control. Only the last one calls the language
          model, and it receives plain text.
        </p>
      </Section>

      <Section
        id="pipelines"
        wide
        tldr="Preparing documents is slow and happens in advance. Answering is fast and happens for each question. They meet at the index."
        example="A library catalogues its books once. Each visitor then finds one in a minute."
        figures={<PipelinesFigure />}
      >
        <p>
          Keep the two apart in your code, like a build and a server. They scale differently and fail
          differently. The index is a copy of your documents, so it can be out of date.
        </p>
        <p>
          The lessons under <a href="#/rag-chunking">Preparing documents</a> and after take each step
          apart.
        </p>
      </Section>

      <Section
        id="choose"
        tldr="Small and shared documents: put them all in the prompt. Large, changing or restricted ones: use RAG. Wrong style or format: adjust the prompt, then fine-tune."
        example="A 60-page handbook fits in the prompt. Ten years of support tickets do not."
        figures={<ChooseFigure />}
      >
        <p>
          Anthropic suggests{' '}
          <Source href="https://www.anthropic.com/engineering/contextual-retrieval">
            skipping RAG below about 200,000 tokens
          </Source>
          , roughly 500 pages, and caching the prompt instead.
        </p>
        <p>
          A large context window does not make retrieval pointless. A 2025 study of 18 models found that{' '}
          <Source href="https://www.trychroma.com/research/context-rot">
            all of them became less reliable as the input grew
          </Source>
          . You also pay for every token on every question.
        </p>
      </Section>

      <Section
        id="limits"
        tldr="A right answer needs two things: search has to find the passage, and the model has to use it. The two success rates multiply."
        example="If search succeeds for 80% of questions and the model for 90% of those, 72% of answers are right."
        figures={
          <>
            <ChainFigure />
            <Video
              id="wd7TZ4w1mSw"
              title="RAG From Scratch: Part 1 (Overview)"
              author="LangChain"
              why="Opens a series that builds each step in code. A good companion to the next lessons."
            />
          </>
        }
      >
        <p>
          RAG reduces made-up answers. It does not end them. The model can misread a passage, and
          search can return a wrong or outdated one.
        </p>
        <p>
          So the first question about any bad answer is: was the right passage in the prompt? It tells
          you which half to fix.
        </p>
      </Section>
    </LessonPage>
  )
}
