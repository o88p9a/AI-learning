import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { LessonLink, Source } from '../ui'
import { CutoffFigure, RoundingFigure, SamplerFigure, StopFigure, ThinkingFigure } from './figures'
import { QUESTIONS } from './questions'
import samplePy from './sample.py?raw'
import sampleTs from './sample.ts?raw'

export default function Sampling() {
  return (
    <LessonPage
      id="sampling"
      hero={
        <>
          <p>
            The model gives odds, and a die decides. Set the temperature to 0, then to 2, and draw again.
          </p>
          <SamplerFigure />
        </>
      }
      tldr={
        <>
          The model scores every possible next token. Ordinary code then picks one, usually at random but
          weighted by the scores. A few settings control how much chance is involved.
        </>
      }
      example={
        <>
          After “The cat sat on the”, floor has 8% and bed 7%. Ask 100 times and you get “floor” about 8 times,
          not always.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="temperature"
        tldr={
          <>
            Low temperature makes likely tokens even more likely. High temperature gives unlikely ones a chance.
            Zero always takes the top one.
          </>
        }
        example={
          <>
            To extract an invoice number, go low. For ten different product names, go higher.
          </>
        }
        figures={
          <CodeExample
            title="Sampling, complete"
            samples={[
              { language: 'TypeScript', code: sampleTs },
              { language: 'Python', code: samplePy },
            ]}
          />
        }
      >
        <p>
          Temperature is not a creativity or accuracy dial. If the model gives a wrong fact 60%, temperature 0
          returns that wrong fact every time.
        </p>
        <p>
          It also matters only where the model is unsure. After “To be, or not to”, almost every setting gives
          “be”.
        </p>
      </Section>

      <Section
        id="cutoffs"
        tldr={
          <>
            Tens of thousands of tokens each have a tiny chance, and picking one of them can derail the text.
            Top-k and top-p remove them from the draw.
          </>
        }
        example={
          <>
            With top-p at 90%, you keep the best tokens until they add up to 90%, and drop the rest.
          </>
        }
        figures={<CutoffFigure />}
      >
        <p>
          One bad token matters because the model has to continue from it. It cannot delete what it has written,
          only carry on.
        </p>
      </Section>

      <Section
        id="stopping"
        tldr={
          <>
            A reply ends when the model produces its end token, or when your limit cuts it off. Always check which
            one happened.
          </>
        }
        example={<>A JSON parse error in production is often a reply that reached the token limit.</>}
        figures={<StopFigure />}
      >
        <p>
          The limit does not make the model write shorter. It does not know about the limit unless you tell it.
          To get a short reply, ask for one.
        </p>
      </Section>

      <Section
        id="thinking"
        tldr={
          <>
            Reasoning models produce working notes first and the answer after. It is the same token loop, trained to
            spend more tokens on hard problems.
          </>
        }
        example={<>Multiplying 17 × 24 in your head is hard. With pen and paper it is three easy steps.</>}
        figures={<ThinkingFigure />}
      >
        <p>
          You trade time and money for accuracy on hard problems.{' '}
          <LessonLink id="training" section="reasoning">See how models learn this.</LessonLink>
        </p>
      </Section>

      <Section
        id="repeatable"
        tldr={
          <>
            Randomness is one reason. Even at temperature 0, tiny rounding differences on shared servers can change
            a token, and everything after it.
          </>
        }
        example={
          <>
            On a computer, 0.02 + 0.2 + 0.78 depends on which two you add first. Try it below.
          </>
        }
        figures={<RoundingFigure />}
      >
        <p>Design for variation: validate outputs, and test how often something works, not whether it worked once.</p>
        <p className="llm-sources">
          Source:{' '}
          <Source href="https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/">
            Defeating Nondeterminism in LLM Inference
          </Source>
          .
        </p>
      </Section>
    </LessonPage>
  )
}
