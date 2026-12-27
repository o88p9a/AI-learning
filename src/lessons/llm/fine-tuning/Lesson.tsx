import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Flow, LessonLink, Source } from '../ui'
import { CASES } from './cases'
import { AdviceFigure, CasesFigure, DataFigure, LoraFigure, OverfitFigure } from './figures'
import loraPy from './lora.py?raw'
import loraTs from './lora.ts?raw'
import { QUESTIONS } from './questions'

export default function FineTuning() {
  return (
    <LessonPage
      id="fine-tuning"
      hero={
        <>
          <p>
            There are three ways to adapt a model: change the prompt, look things up, or train it further. Describe your
            problem and see where to start.
          </p>
          <AdviceFigure />
        </>
      }
      tldr={
        <>
          Use prompting for instructions, retrieval (RAG) for facts, and fine-tuning for consistent behaviour. Try them in
          that order, because each step costs more than the one before.
        </>
      }
      example={
        <>
          For a new employee, prompting is the briefing, RAG is access to the wiki, and fine-tuning is three months of
          training on the job.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="choose"
        tldr={
          <>
            Ask what is missing. If the model lacks information, give it information. If it has everything and still behaves
            differently from what you want, consider training.
          </>
        }
        example={
          <>
            It does not know your return policy: RAG. It knows the policy but answers too formally: prompt first, then
            fine-tuning.
          </>
        }
        figures={<CasesFigure />}
      >
        <p>They combine well. A fine-tuned model can still read retrieved documents, and usually should.</p>
      </Section>

      <Section
        id="ladder"
        tldr={
          <>
            Climb only when the step you are on has been measured and is not enough. Many products never need the last ones.
          </>
        }
        example={
          <>
            Two days spent on test cases and a better prompt often remove the need for a two-month training project.
          </>
        }
        figures={
          <Flow
            title="The ladder"
            example={CASES.ladder}
            steps={[
              ['Test set', '20 to 100 real cases with checks. Without them you cannot tell whether any later step helped.', <p key="a"><LessonLink id="prompting" section="testing">See how to build one.</LessonLink></p>],
              ['Clear prompt', 'Task, reader, reason, format, and what to do when unsure.', <p key="p"><LessonLink id="prompting">See how each part changes the answer.</LessonLink></p>],
              ['Examples', 'Three to five in the prompt.', 'Choose varied ones, including a difficult case. If fifty examples help much more than five, that is a sign that fine-tuning could help too.'],
              ['Better context', 'Retrieval, tools, and less noise.', <p key="b">Most quality problems in real products are missing or wrong context, not a lack of ability in the model.</p>],
              ['Other model', 'Try a stronger one, or more thinking. If it solves the task, you know it can be solved.', 'Models improve several times a year. Waiting for the next one is sometimes the cheapest way to better results, and your test set tells you within an hour whether it helps.'],
              ['Fine-tune', 'For behaviour that is still not consistent, or to move a solved task to a smaller model.', <p key="c">A good order is to solve the task with a large model first, collect its checked answers, and then train a small model on them.</p>],
            ]}
          />
        }
      >
        <p>
          A fine-tuned model is also something you now own: data, training runs, hosting, and a repeat for each new base
          model.
        </p>
      </Section>

      <Section
        id="lora"
        tldr={
          <>
            Training all weights is expensive. LoRA freezes them and trains two thin matrices whose product is added as a
            correction.
          </>
        }
        example={
          <>
            For one matrix of 16.8 million numbers, rank 16 trains only 131,000. That is 0.8%.
          </>
        }
        figures={
          <>
            <LoraFigure />
            <CodeExample
              title="A LoRA layer"
              samples={[
                { language: 'TypeScript', code: loraTs },
                { language: 'Python', code: loraPy },
              ]}
            />
          </>
        }
      >
        <p>
          Think of it as a patch file. The original stays untouched, the change is small, and you can remove it again.
        </p>
      </Section>

      <Section
        id="data"
        tldr={
          <>
            The model copies whatever is in the examples, including contradictions, leaks and mistakes. A few hundred clean
            rows beat thousands of careless ones.
          </>
        }
        example={
          <>If two people label the same ticket differently, the model learns to be undecided.</>
        }
        figures={<DataFigure />}
      >
        <p>
          Use the same prompt format in training as in production. A model trained on one format can fail on another that
          looks nearly the same.
        </p>
      </Section>

      <Section
        id="overfitting"
        tldr={
          <>
            With too much training on a small set, the model memorises it. Watch the score on examples it has not seen, and
            stop when that gets worse.
          </>
        }
        example={
          <>A student who learns last year’s exam by heart does brilliantly on it, and badly on this year’s.</>
        }
        figures={<OverfitFigure />}
      >
        <p>
          The method is the same gradient descent as in{' '}
          <LessonLink id="training" section="descent">the training lesson</LessonLink>, only with less data and a model that
          already works.
        </p>
        <p className="llm-sources">
          Sources: <Source href="https://arxiv.org/abs/2106.09685">LoRA</Source>,{' '}
          <Source href="https://arxiv.org/abs/2305.14314">QLoRA</Source>,{' '}
          <Source href="https://arxiv.org/abs/2405.05904">Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?</Source>
        </p>
      </Section>
    </LessonPage>
  )
}
