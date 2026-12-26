import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { LessonLink, Source } from '../ui'
import { BudgetFigure, CacheFigure, FocusFigure, FullFigure, ResendFigure } from './figures'
import { QUESTIONS } from './questions'
import trimPy from './trim.py?raw'
import trimTs from './trim.ts?raw'

export default function ContextWindow() {
  return (
    <LessonPage
      id="context-window"
      hero={
        <>
          <p>
            For one request, the context window is the model’s whole world. Instructions, documents, the chat so
            far and the reply all share the same space.
          </p>
          <BudgetFigure />
        </>
      }
      tldr={
        <>
          The context window is the maximum number of tokens a model can work with at once. What is not in it does
          not exist for the model. What is in it costs money, time and attention.
        </>
      }
      example={
        <>
          It is a desk, not a library. You can only work with the papers on it, and a messy desk makes it harder to
          find the right one.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="window"
        tldr={
          <>
            Input and output count together. Knowledge from training is separate: it is in the weights and takes no
            space in the window.
          </>
        }
        example={
          <>
            200,000 tokens is roughly 150,000 English words, about two novels. A medium-sized codebase does not fit.
          </>
        }
      >
        <p>
          The two kinds of knowledge behave differently. Training knowledge is broad, vague and frozen. Text in the
          window is precise and current, and the model can quote it. For anything that must be right, put it in the
          window.
        </p>
      </Section>

      <Section
        id="stateless"
        tldr={
          <>
            The model keeps nothing between requests. To continue a chat, your app sends all earlier messages again,
            so each turn is larger than the last.
          </>
        }
        example={
          <>
            Imagine a colleague who forgets everything after each reply. You would hand them the full transcript every
            time.
          </>
        }
        figures={<ResendFigure />}
      >
        <p>
          Total input grows roughly with the square of the number of turns. This is why long chats and agents get
          expensive, and why starting fresh for a new topic is a good habit.
        </p>
      </Section>

      <Section
        id="full"
        wide
        tldr={
          <>
            You can drop old messages, summarise them, store facts separately, or search the history. Each keeps
            something and loses something else.
          </>
        }
        example={
          <>
            A support chat should never lose the order number. Save it as a fact instead of hoping it survives.
          </>
        }
        figures={
          <>
            <FullFigure />
            <CodeExample
              title="Drop the oldest messages safely"
              samples={[
                { language: 'TypeScript', code: trimTs },
                { language: 'Python', code: trimPy },
              ]}
            />
          </>
        }
      >
        <p>Real products combine them: recent messages in full, a summary of the rest, and key facts from a database.</p>
      </Section>

      <Section
        id="focus"
        tldr={
          <>
            Models get less reliable as the prompt grows, and similar but wrong passages do the most damage. Send what
            the task needs, not everything you have.
          </>
        }
        example={
          <>
            Three versions of a policy in one prompt invite the model to quote the wrong one.
          </>
        }
        figures={<FocusFigure />}
      >
        <p>
          Choosing what goes in is called <b>context engineering</b>, and it often improves results more than rewording
          the prompt. <LessonLink id="rag">Retrieval (RAG)</LessonLink> is one way to automate it.
        </p>
        <p className="llm-sources">
          Sources: <Source href="https://arxiv.org/abs/2307.03172">Lost in the Middle</Source>,{' '}
          <Source href="https://www.trychroma.com/research/context-rot">Context Rot</Source>,{' '}
          <Source href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Claude docs on context windows</Source>.
        </p>
      </Section>

      <Section
        id="caching"
        tldr={
          <>
            If a prompt starts with the same tokens as a recent one, the server can reuse its work for that part. It is
            cheaper and faster.
          </>
        }
        example={
          <>
            A 29,000-token prompt with the current time in its first line reuses nothing. Move that line to the end and
            almost everything is reused.
          </>
        }
        figures={<CacheFigure />}
      >
        <p>Order your prompt by how often each part changes: never, sometimes, every time.</p>
        <p>Cached tokens still take up space in the window. They only cost less.</p>
      </Section>
    </LessonPage>
  )
}
