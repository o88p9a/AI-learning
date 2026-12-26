import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { LessonLink, Source } from '../ui'
import evaluatePy from './evaluate.py?raw'
import evaluateTs from './evaluate.ts?raw'
import { BuilderFigure, ChainFigure, EvalFigure, FewShotFigure, GrammarFigure } from './figures'
import { QUESTIONS } from './questions'
import structuredPy from './structured.py?raw'
import structuredTs from './structured.ts?raw'

export default function Prompting() {
  return (
    <LessonPage
      id="prompting"
      hero={
        <>
          <p>
            A vague prompt is not an error. The model simply guesses the rest. Switch parts on and see which guesses
            disappear.
          </p>
          <BuilderFigure />
        </>
      }
      tldr={
        <>
          A prompt is everything you give the model for one request. Good prompts are not magic words. They contain
          the information, examples and format that the task needs, and they are tested.
        </>
      }
      example={
        <>
          “Summarise this” is a wish. “Summarise this incident for the support team in three bullets, and start with
          what customers will notice” is a task.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="parts"
        tldr={
          <>
            State the task, the reader, the reason, the facts, the format, and what to do when something is missing.
          </>
        }
        example={
          <>
            Show the prompt to a colleague who does not know the project. If they have questions, so does the model, but
            it will not ask.
          </>
        }
      >
        <p>
          Say what you want rather than only what you do not want. “Write in flowing paragraphs” works better than “no
          bullet points”.
        </p>
        <p>
          If an answer is wrong because a fact was missing, rewording will not help. Add the fact, by hand or with{' '}
          <LessonLink id="rag">retrieval</LessonLink>.
        </p>
      </Section>

      <Section
        id="examples"
        wide
        tldr={
          <>A few input and output pairs fix the format, tone and level of detail better than a long description.</>
        }
        example={
          <>
            Instead of explaining your commit message style, paste three good commit messages.
          </>
        }
        figures={<FewShotFigure />}
      >
        <p>
          Modern assistants understand “classify this review” without examples. They still help when your format is
          unusual or the line between two labels is a matter of taste.
        </p>
      </Section>

      <Section
        id="steps"
        tldr={
          <>
            Let the model work before it answers, or split the job into several prompts and check the result of each.
          </>
        }
        example={
          <>
            For a contract review: first list the obligations, then judge each one, then write the summary.
          </>
        }
        figures={<ChainFigure />}
      >
        <p>
          If the steps are known in advance, put them in code. If the model has to decide what to do next, you are
          building an <LessonLink id="agents">agent</LessonLink>.
        </p>
      </Section>

      <Section
        id="structure"
        wide
        tldr={
          <>
            When code reads the output, use the API’s structured output feature with a schema. Then validate the content
            yourself.
          </>
        }
        example={
          <>
            “Reply in JSON” may give you “Sure! Here is the JSON:” first. A schema makes that impossible.
          </>
        }
        figures={
          <>
            <GrammarFigure />
            <CodeExample
              title="Validate, and retry with the error"
              samples={[
                { language: 'TypeScript', code: structuredTs },
                { language: 'Python', code: structuredPy },
              ]}
            />
          </>
        }
      >
        <p>
          The code below works with any model, including those without that feature. Text from users goes in as data.
          That lowers the risk of <LessonLink id="llm-limits" section="injection">prompt injection</LessonLink>, but
          does not remove it.
        </p>
      </Section>

      <Section
        id="testing"
        wide
        tldr={
          <>
            Keep a set of example inputs with a check for each. Run it whenever you change the prompt or the model.
          </>
        }
        example={
          <>
            You fix the reply for one angry customer and unknowingly break it for all Hungarian ones. A test set shows
            that before your users do.
          </>
        }
        figures={
          <>
            <EvalFigure />
            <CodeExample
              title="A small test runner"
              samples={[
                { language: 'TypeScript', code: evaluateTs },
                { language: 'Python', code: evaluatePy },
              ]}
            />
            <Video
              id="EWvNQjAaOHw"
              title="How I use LLMs"
              author="Andrej Karpathy, 2 h 11 min"
              why="Practical use rather than theory: when to use thinking, files, search and code, with many examples."
            />
          </>
        }
      >
        <p>
          Store prompts in version control, review changes, and log which version produced which reply. A prompt is part
          of your program.
        </p>
        <p className="llm-sources">
          Source:{' '}
          <Source href="https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices">
            Claude prompting best practices
          </Source>
          . Most of it applies to other models too.
        </p>
      </Section>
    </LessonPage>
  )
}
