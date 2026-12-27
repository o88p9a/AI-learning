import { CodeExample } from '../../../components/CodeExample'
import { LessonPage, Section } from '../../../components/lesson/LessonPage'
import { Video } from '../../../components/Video'
import { Flow, LessonLink, Source } from '../ui'
import { CASES } from './cases'
import { DescentFigure, MaskFigure, PracticeFigure, PreferenceFigure, SurpriseFigure, TrainFigure } from './figures'
import { QUESTIONS } from './questions'
import tinyModelTs from './tinyModel.ts?raw'
import trainPy from './train.py?raw'

const STAGES = (
  <Flow
    title="From random numbers to an assistant"
    example={CASES.stages}
    steps={[
      ['Random model', 'All parameters start as random numbers. It writes noise.', 'Random, but not careless: the size of the starting numbers is chosen so that signals neither explode nor vanish on their way through the layers. The architecture and the tokenizer are fixed before this point.', { in: 'An architecture and a tokenizer', out: 'Noise' }],
      ['Pretraining', 'Predict the next token over trillions of tokens. This is where language, facts and code come from, and nearly all of the cost.', <p key="a">The result is a base model: it continues text but does not follow instructions.</p>, { in: 'Trillions of tokens of text', out: 'A base model that continues any text', cost: 'Nearly all of the computing time', risk: 'the data is full of copies, spam or the test questions' }],
      ['Instruction tuning', 'Examples of good conversations teach it to answer.', <p key="b">Also called supervised fine-tuning, or SFT. Thousands to millions of examples, compared with trillions of tokens before.</p>, { in: 'Example conversations', out: 'A model that answers', risk: 'wrong examples teach it to sound sure when it does not know' }],
      ['Preference tuning', 'Comparisons between answers teach it which ones people prefer.', <p key="c">RLHF and DPO are the common methods. Tone, helpfulness and refusals are shaped here.</p>, { in: 'Pairs of answers and which one was better', out: 'A model with better manners', cost: 'People’s time, or another model’s', risk: 'people prefer flattery, so the model learns to flatter' }],
      ['Reinforcement learning', 'Practice on problems with checkable answers teaches it to reason and use tools.', <p key="d">This stage has grown the most since 2024. It is the main difference between older chat models and today’s reasoning models.</p>, { in: 'Problems with a check', out: 'Better habits for long problems', cost: 'Many attempts for each problem', risk: 'it finds a way to pass the check without solving the problem' }],
      ['Assistant', 'The weights are frozen and served to everyone.', <p key="e">Before release, the model is tested for ability and safety. Problems found there send it back to earlier stages.</p>, { in: 'Finished weights', out: 'Replies to everyone', cost: 'Computing time for every reply, for as long as it is in use', risk: 'the world changes and the weights do not' }],
    ]}
  />
)

export default function Training() {
  return (
    <LessonPage
      id="training"
      hero={
        <>
          <p>
            Training starts with random numbers and one instruction: predict better. Press start and watch a
            tiny model go from noise to almost-words.
          </p>
          <TrainFigure />
        </>
      }
      tldr={
        <>
          Show the model text, let it predict each next token, and nudge its numbers towards the right
          answer. After trillions of tokens it writes well. Then teach it to answer, to be helpful, and to
          reason.
        </>
      }
      example={
        <>
          Like learning a trade: first read every book in the library, then watch an expert answer
          questions, then get feedback, then practise with an answer key.
        </>
      }
      questions={QUESTIONS}
    >
      <Section
        id="loss"
        tldr={
          <>
            The loss measures how surprised the model was by the real next token. Low probability means high
            loss. Training tries to make the average loss small.
          </>
        }
        example={
          <>
            “…most famous buildings” is mildly surprising. “…most famous sandwiches” is about 90,000 times
            less likely, so its loss is much higher.
          </>
        }
        figures={<SurpriseFigure />}
      >
        <p>
          No one has to label anything: the text itself holds the right answer, one token further on. That is
          why models can learn from most of the public web. It is called self-supervised learning.
        </p>
      </Section>

      <Section
        id="descent"
        tldr={
          <>
            For every weight, work out whether raising it would raise or lower the loss. Then move it slightly
            the other way. That is gradient descent.
          </>
        }
        example={<>Walking down a foggy hill: you cannot see the valley, but you can feel which way the ground slopes.</>}
        figures={
          <>
            <DescentFigure />
            <CodeExample
              title="The training loop"
              samples={[
                { language: 'TypeScript (the tiny model above)', code: tinyModelTs },
                { language: 'Python (PyTorch)', code: trainPy },
              ]}
            />
          </>
        }
      >
        <p>
          No single step teaches a fact. Each one shifts billions of numbers by a tiny amount, and knowledge is
          what remains after many of them.
        </p>
      </Section>

      <Section
        id="pretraining"
        tldr={
          <>
            The model reads an enormous, filtered collection of web pages, books and code. This costs the most
            and gives it nearly everything it knows.
          </>
        }
        example={
          <>
            Llama 3 405B read 15.6 trillion tokens on up to 16,000 GPUs. At 300 words a minute, a person would
            need about 74,000 years.
          </>
        }
        figures={
          <>
            {STAGES}
            <Flow
              title="How Llama 3’s web data was cleaned"
              example={CASES.cleaning}
              steps={[
                ['Crawl', 'Raw HTML from the web.', 'Much of it comes from crawlers that fetch billions of pages, such as Common Crawl. Whether site owners can opt out, and whether training on their text is allowed, is still argued in court.'],
                ['Safety filter', 'Drop sites with adult content or a lot of personal data.', 'Filters work by site and by page. They miss some, which is one reason models can still repeat private details that were on the public web.'],
                ['Extract text', 'Remove menus and markup, but keep code and maths intact.', 'General tools for removing markup tend to destroy indentation and formulas. A model that is meant to write code needs both.'],
                ['Deduplicate', 'By address, by document, and by line.', 'Repeated text wastes computation and makes the model memorise it word for word. Near-duplicates are found by comparing small fingerprints of each document (MinHash).'],
                ['Heuristics', 'Drop pages with excessive repetition or odd token statistics.', 'Simple rules catch pages that are lists of keywords, broken encodings or endless calendars. They are cheap, so they run before the slower classifiers.'],
                ['Quality model', 'A classifier scores each page, and the best are kept.', 'The classifiers were trained on pages that an earlier Llama model had judged. Models helping to build their successors is now routine.'],
                ['Mix', 'Balance web, code, maths and languages.', 'More code tends to improve reasoning, and more languages cost some English quality. Teams test mixtures on small models first, because the big run can only be paid for once.'],
              ]}
              caption="Steps from the Llama 3 paper. Other labs publish less, but describe similar pipelines."
            />
          </>
        }
      >
        <p>
          The training data ends on some date, the <b>knowledge cutoff</b>. The model knows nothing later
          unless you put it in the prompt.
        </p>
        <p>
          Scaling laws predict how the loss falls with more data, parameters and computation, so labs can plan a
          run from small experiments. They predict the loss, not which skills will appear.
        </p>
      </Section>

      <Section
        id="instructions"
        tldr={
          <>
            Continue training on example conversations, and score only the assistant’s part. The model learns
            the form of an answer.
          </>
        }
        example={
          <>Before: “How do I undo a commit?” is followed by more questions. After: it is followed by a solution.</>
        }
        figures={<MaskFigure />}
      >
        <p>
          The method is the same next-token training as before, on different text. That makes it something you
          can do yourself on an open model.{' '}
          <LessonLink id="fine-tuning">See when that is worth it.</LessonLink>
        </p>
      </Section>

      <Section
        id="preferences"
        tldr={
          <>
            It is hard to write the perfect answer, but easy to say which of two is better. Those choices train
            the model further.
          </>
        }
        example={
          <>Raters keep choosing the answer that admits uncertainty, so the model says “I am not sure” more often.</>
        }
        figures={<PreferenceFigure />}
      >
        <p>
          Some labs also let a model do the comparing, guided by written principles. It scales better than human
          rating, and the principles can be read and discussed.
        </p>
      </Section>

      <Section
        id="reasoning"
        tldr={
          <>
            Give the model problems whose answers can be checked, let it try many times, and strengthen whatever
            led to correct results.
          </>
        }
        example={
          <>It writes 16 solutions to a coding task. Three pass the tests. Those three become more likely.</>
        }
        figures={<PracticeFigure />}
      >
        <p>
          This is where long “thinking” before an answer comes from. It works best where checking is cheap, so
          models have improved faster at maths and code than at judging a poem.
        </p>
        <Video
          id="7xTGNNLPyMI"
          title="Deep Dive into LLMs like ChatGPT"
          author="Andrej Karpathy, 3.5 hours"
          why="The most complete walk through all these stages for a general audience. No maths needed."
        />
        <p className="llm-sources">
          Sources: <Source href="https://ar5iv.labs.arxiv.org/html/2407.21783">Llama 3</Source>,{' '}
          <Source href="https://arxiv.org/abs/2203.02155">InstructGPT</Source>,{' '}
          <Source href="https://arxiv.org/abs/2305.18290">DPO</Source>,{' '}
          <Source href="https://arxiv.org/abs/2501.12948">DeepSeek-R1</Source>.
        </p>
      </Section>
    </LessonPage>
  )
}
