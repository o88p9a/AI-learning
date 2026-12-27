import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Flow, LessonLink, Source } from '../ui'
import blockPy from './block.py?raw'
import blockTs from './block.ts?raw'
import { CASES } from './cases'
import {
  ExpertsFigure,
  LayerFigure,
  LayersFigure,
  NeuronFigure,
  ParametersFigure,
  StreamFigure,
} from './figures'
import { QUESTIONS } from './questions'

export default function Transformer() {
  return (
    <LessonPage
      id="transformer"
      hero={
        <>
          <p>
            A transformer refines a guess layer by layer. Move the slider to see what GPT-2 would answer
            if you stopped it early.
          </p>
          <LayersFigure />
        </>
      }
      tldr={
        <>
          A transformer turns each token into a list of numbers, passes the lists through a stack of
          identical layers, and turns the last one into a prediction. Each layer lets tokens exchange
          information, then processes each token on its own.
        </>
      }
      example={
        <>
          Think of a document passed through 32 editors. Each reads everything, adds a few notes in the
          margin, and hands it on. The last one writes the conclusion.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="path"
        tldr={
          <>
            Six steps: split into tokens, look up their vectors, run the layers, take the last vector,
            score every token in the vocabulary, turn the scores into probabilities.
          </>
        }
        example={
          <>
            In GPT-2 small, a 5-token text becomes a table of 5 rows and 768 columns. It keeps that shape
            through all 12 layers.
          </>
        }
        figures={
          <Flow
            title="GPT-2 small, from start to end"
            example={CASES.startToEnd}
            steps={[
              ['Tokens', '“The keys to the cabinet” becomes 5 numbers. Shape: 5.', <><p>The tokenizer is separate code with a fixed vocabulary.</p><p><LessonLink id="tokens">Read how text is split.</LessonLink></p></>],
              ['Embeddings', 'Each number selects a row of the table. GPT-2 also adds a vector for the position. Shape: 5 × 768.', <><p>Newer models leave out the position vector and rotate queries and keys inside attention instead (RoPE).</p><p><LessonLink id="embeddings">Read about embeddings.</LessonLink></p></>],
              [
                '12 layers',
                'Each layer has the same structure and its own numbers. The shape stays 5 × 768.',
                <Flow
                  example={CASES.oneLayer}
                  key="layer"
                  title="Inside one layer"
                  steps={[
                    ['Normalise', 'Rescale each vector.'],
                    ['Attention', 'Tokens read from earlier tokens.', <><p>Several heads run side by side, each looking for something different.</p><p><LessonLink id="attention">Open the attention lesson.</LessonLink></p></>],
                    ['Add', 'The result is added to the input.'],
                    ['Normalise', 'Rescale again.'],
                    ['Feed-forward', 'Each token is processed alone.', 'Widen the vector, switch off what does not match, narrow it again. This is where most parameters are.'],
                    ['Add', 'Again added, not replaced.'],
                  ]}
                  loop={{ from: 5, to: 0, label: 'repeat with the next layer' }}
                />,
              ],
              ['Last vector', 'To predict what follows, only the last token’s vector is needed. Shape: 768.', 'During training, every position is used: each one predicts its own next token, so one text of 1,000 tokens gives 1,000 exercises in a single pass.'],
              ['Scores', 'Compare the vector with all 50,257 rows of the table. Shape: 50,257.', 'These raw scores are called logits. GPT-2 uses the embedding table a second time here, so “close to the row for requests” literally means “predict requests”.'],
              ['Probabilities', 'Softmax turns scores into shares that add up to 100%.', <><p>The model is now done. Choosing a token is separate code.</p><p><LessonLink id="sampling">See how a token is chosen.</LessonLink></p></>],
            ]}
          />
        }
      >
        <p>
          Nothing here loops over the text. All tokens go through a layer at the same time, which suits
          GPUs, and is a big reason why this design replaced earlier ones that read word by word.
        </p>
        <Video
          id="wjZofJX0v4M"
          title="Transformers, the tech behind LLMs"
          author="3Blue1Brown"
          why="The same path, animated. Watch it if the shapes above feel abstract."
        />
      </Section>

      <Section
        id="layer"
        tldr={
          <>
            Attention is the only step where tokens exchange information. The feed-forward part then works
            on each token separately.
          </>
        }
        example={
          <>
            Attention lets “it” collect “server”. Feed-forward then works out what “it, the server” implies.
          </>
        }
        figures={
          <>
            <LayerFigure />
            <CodeExample
              title="One layer"
              samples={[
                { language: 'TypeScript', code: blockTs },
                { language: 'Python', code: blockPy },
              ]}
            />
          </>
        }
      >
        <p>
          That is the whole architecture. Large models differ from small ones mostly in how many layers
          there are and how wide the vectors are.
        </p>
      </Section>

      <Section
        id="stream"
        tldr={
          <>
            Each part adds its result to the vector it received. The running total is called the residual
            stream.
          </>
        }
        example={
          <>
            It works like commits on a branch: every layer adds a change, and nothing before it is lost.
          </>
        }
        figures={<StreamFigure />}
      >
        <p>
          The model is not looking up an answer at the end. Evidence for “requests” builds up until it
          outweighs the alternatives, as the opening figure shows with real numbers.
        </p>
      </Section>

      <Section
        id="feed-forward"
        tldr={
          <>
            The feed-forward part is a large set of pattern detectors. When a pattern is present, it adds
            something related to the stream.
          </>
        }
        example={
          <>“First name Michael” and “last name Jordan” together trigger “basketball”.</>
        }
        figures={
          <>
            <NeuronFigure />
            <Video
              id="9-Jl0dxWQs8"
              title="How might LLMs store facts"
              author="3Blue1Brown"
              why="Works through this Michael Jordan example with the actual matrices."
            />
          </>
        }
      >
        <p>
          Much of what a model seems to know sits in these layers, as tendencies rather than records. You
          cannot list the facts, and you cannot delete one cleanly.
        </p>
      </Section>

      <Section
        id="parameters"
        tldr={
          <>
            Most parameters are in the feed-forward layers. Width matters more than depth, because the
            matrices grow with its square.
          </>
        }
        example={<>In GPT-2 small, feed-forward layers hold 57 of 124 million parameters.</>}
        figures={<ParametersFigure />}
      >
        <p>
          A larger model has more detectors and more room per token, so it knows more and follows harder
          instructions. It is also slower and more expensive, for every single token.
        </p>
      </Section>

      <Section
        id="experts"
        tldr={
          <>
            A mixture-of-experts model replaces one big feed-forward part with several, and sends each
            token through only a few of them.
          </>
        }
        example={
          <>A hospital has many doctors on staff, but you see two. It is large without every visit being slow.</>
        }
        figures={<ExpertsFigure />}
      >
        <p>
          So “how big is it?” has two answers: parameters stored and parameters used per token. Many of the
          largest open models, such as DeepSeek-V3 with 671 billion stored and 37 billion used, are built this way.
        </p>
        <Video
          id="l8pRSuU81PU"
          title="Let’s reproduce GPT-2 (124M)"
          author="Andrej Karpathy, 4 hours"
          why="Builds and trains the exact model used in these figures. For when you want to write one yourself."
        />
        <p className="llm-sources">
          Sources: <Source href="https://ar5iv.labs.arxiv.org/html/2407.21783">Llama 3</Source>,{' '}
          <Source href="https://arxiv.org/abs/2401.04088">Mixtral of Experts</Source>,{' '}
          <Source href="https://arxiv.org/abs/2412.19437">DeepSeek-V3</Source>.
        </p>
      </Section>
    </LessonPage>
  )
}
