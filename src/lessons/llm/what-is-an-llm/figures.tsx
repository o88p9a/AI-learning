import { useState } from 'react'
import { Bars, Figure, Flow, LessonLink, percent, Pick, visible } from '../ui'
import { CASES } from './cases'
import tree from './gpt2-tree.json'
import { learn, score, words, type Message } from './wordScores'

type Branch = readonly [token: string, probability: number, next?: readonly unknown[]]

/** Follow real GPT-2 predictions by choosing each token yourself. */
export function NextTokenFigure() {
  const [start, setStart] = useState(0)
  const [path, setPath] = useState<number[]>([])
  const { prompt, next } = tree[start] ?? tree[0]!

  let options = next as unknown as readonly Branch[] | undefined
  const chosen: string[] = []
  for (const step of path) {
    const branch: Branch | undefined = options?.[step]
    if (!branch) break
    chosen.push(branch[0])
    options = branch[2] as readonly Branch[] | undefined
  }
  const rest = 1 - (options ?? []).reduce((sum, [, p]) => sum + p, 0)

  return (
    <Figure
      title="You choose, GPT-2 predicts"
      example={CASES.nextToken}
      caption="Real probabilities from GPT-2 small, a 2019 model with 124 million numbers inside. Pick a token and every prediction after it changes."
      drills={[
        {
          title: 'Where do the percentages come from?',
          content: (
            <>
              <Flow
                title="Inside one prediction"
                example={CASES.onePrediction}
                steps={[
                  ['Numbers in', 'The text becomes a list of token numbers.', <p key="a"><LessonLink id="tokens">Read about tokens.</LessonLink></p>],
                  ['Vectors', 'Each number selects a learned list of 768 values.', <p key="b"><LessonLink id="embeddings">Read about embeddings.</LessonLink></p>],
                  ['12 layers', 'The lists are combined and refined, layer after layer.', <p key="c"><LessonLink id="transformer">Look inside the layers.</LessonLink></p>],
                  ['Scores', 'Every one of the 50,257 tokens gets a score.'],
                  ['Percentages', 'The scores are scaled so that they add up to 100%.', <p key="d"><LessonLink id="attention" section="softmax">See how softmax does this.</LessonLink></p>],
                ]}
              />
              <p>The numbers used in these steps were learned by reading about 40 GB of web text.</p>
            </>
          ),
        },
        {
          title: 'Is that all it does?',
          content: (
            <p>
              Yes and no. The only output is a next token. But the inner work needed to predict it well can be rich.
              Researchers found, for example, that a model writing a rhyming poem had already settled on the rhyme word
              before it started the line. “Just predicts the next word” describes the interface, not the mechanism.
            </p>
          ),
        },
      ]}
    >
      <Pick
        label="Start with"
        options={tree.map((t, i) => ({ value: i, label: t.prompt }))}
        value={start}
        onChange={(value) => {
          setStart(value)
          setPath([])
        }}
      />
      <p className="llm-paper" role="status">
        {prompt}
        {chosen.map((token, i) => (
          <span key={i} className={i === chosen.length - 1 ? 'new' : undefined}>
            {token}
          </span>
        ))}
        {options && ' …'}
      </p>
      {options ? (
        <Bars
          label="Most likely next tokens"
          rows={[
            ...options.map(([token, p], i) => ({
              label: visible(token),
              size: p,
              shown: percent(p),
              onClick: () => setPath([...path, i]),
            })),
            { label: 'all others', size: rest, shown: percent(rest), off: true },
          ]}
        />
      ) : (
        <p>
          Four tokens, four separate predictions. A real reply is the same loop, repeated hundreds
          of times.
        </p>
      )}
      <div className="row">
        <button
          type="button"
          className="button quiet"
          disabled={path.length === 0}
          onClick={() => setPath(path.slice(0, -1))}
        >
          Undo
        </button>
      </div>
    </Figure>
  )
}

const RINGS = [
  {
    name: 'Artificial intelligence',
    what: 'Any technique that makes software do things we associate with thinking.',
    also: 'Also here, but not learned from data: a chess engine that searches moves, a rule-based fraud check, a route planner.',
  },
  {
    name: 'Machine learning',
    what: 'Software that gets its behaviour from examples instead of hand-written rules.',
    also: 'Also here: spam filters, credit scoring with decision trees, product recommendations.',
  },
  {
    name: 'Deep learning',
    what: 'Machine learning with neural networks: many layers of simple arithmetic whose numbers are learned.',
    also: 'Also here: face unlock, speech recognition, image generation.',
  },
  {
    name: 'Large language models',
    what: 'Very large neural networks trained to predict text. Almost all use the transformer design.',
    also: 'Examples: the models behind ChatGPT, Claude and Gemini, and open ones such as Llama, Qwen and DeepSeek.',
  },
]

export function RingsFigure() {
  const [index, setIndex] = useState(3)
  const ring = RINGS[index]!
  const nest = (i: number) => {
    const item = RINGS[i]
    if (!item) return null
    return (
      <div className={`ring ${i === index ? 'on' : ''}`}>
        <button type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
          {item.name}
        </button>
        {nest(i + 1)}
      </div>
    )
  }
  return (
    <Figure
      title="Each box is a special case of the one around it"
      example={CASES.rings}
      caption="Select a box. An LLM belongs to all four, while a spam filter stops at machine learning."
      drills={[
        {
          title: 'What is a neural network?',
          content: (
            <>
              <p>
                A long calculation made of simple steps: multiply the inputs by learned numbers, add them up, and pass on
                the result only if it is large enough. One such step is called a neuron. Thousands of them form a layer,
                and layers are stacked.
              </p>
              <Flow
                title="From input to output"
                example={CASES.layersOfNetwork}
                steps={[
                  ['Input', 'Pixels, sound or text, as numbers.'],
                  ['Early layers', 'React to simple patterns, such as edges in an image or common word pairs.'],
                  ['Later layers', 'Combine those into larger ones: a wheel, a car, a sarcastic remark.'],
                  ['Output', 'A label, or a probability for each next token.'],
                ]}
              />
              <p>The name is inspired by the brain, but the resemblance ends there.</p>
            </>
          ),
        },
        {
          title: 'A short history',
          content: (
            <Flow
              title="How we got here"
              example={CASES.history}
              steps={[
                ['1950s', 'The term “artificial intelligence” appears. Programs follow hand-written rules.'],
                ['1990s', 'Learning from data spreads, for spam filters and handwriting.'],
                ['2012', 'Deep networks trained on GPUs win at image recognition by a wide margin.'],
                ['2017', 'Google researchers publish the transformer, the design behind today’s LLMs.'],
                ['2020', 'GPT-3 shows that a much larger model can do new tasks from a few examples.'],
                ['2022', 'ChatGPT makes it usable for everyone.'],
                ['Since 2024', 'Models that reason before answering, use tools and work as agents.'],
              ]}
            />
          ),
        },
      ]}
    >
      <div className="llm-split">
        <div className="rings">{nest(0)}</div>
        <div role="status">
          <p>
            <strong>{ring.name}</strong>
          </p>
          <p>{ring.what}</p>
          <p className="llm-soft">{ring.also}</p>
        </div>
      </div>
    </Figure>
  )
}

const EXAMPLES: readonly Message[] = [
  { text: 'Win a free prize now', spam: true },
  { text: 'Free money, click now', spam: true },
  { text: 'Claim your prize today', spam: true },
  { text: 'Lunch today at noon?', spam: false },
  { text: 'The build is free of errors', spam: false },
  { text: 'Can you review my change today', spam: false },
]
const TESTS = ['Claim your free prize', 'Review the build now', 'You are a winner']

export function LearnedFigure() {
  const [examples, setExamples] = useState(EXAMPLES)
  const [test, setTest] = useState(TESTS[0]!)
  const weights = learn(examples)
  const total = score(test, weights)
  const verdict = Math.abs(total) < 0.05 ? 'cannot tell' : total > 0 ? 'spam' : 'not spam'

  return (
    <Figure
      title="Change the examples and the behaviour changes"
      example={CASES.learned}
      drills={[
        {
          title: 'How the numbers are calculated',
          content: (
            <>
              <p>
                For each word, compare how often it appears in spam and in normal messages. Appearing mostly in spam gives a
                positive number, the reverse a negative one, and an equal share gives zero. The numbers of all words in a
                message are added up.
              </p>
              <p>This method is called naive Bayes. It powered many early spam filters.</p>
            </>
          ),
        },
        {
          title: 'Rules and learning compared',
          content: (
            <table className="llm-table">
              <thead><tr><th scope="col">Written rules</th><th scope="col">Learned behaviour</th></tr></thead>
              <tbody>
                <tr><td>You can read why it decided</td><td>You can only test what it does</td></tr>
                <tr><td>Fails on cases nobody thought of</td><td>Handles new cases that resemble its examples</td></tr>
                <tr><td>Fix a line of code</td><td>Fix the data, the input, or the checks around it</td></tr>
                <tr><td>Right for tax calculations</td><td>Right for “does this sound angry?”</td></tr>
              </tbody>
            </table>
          ),
        },
      ]}
      caption="Nobody writes a rule about “free” or “prize”. Each word’s number is computed from the labels. An LLM has billions of numbers and learns from predicting text, but the principle is the same."
    >
      <div className="llm-split">
        <div>
          <p className="llm-soft">Training examples (select one to flip its label)</p>
          <ul className="cards">
            {examples.map((example, i) => (
              <li key={example.text}>
                <button
                  type="button"
                  className="card-row"
                  onClick={() =>
                    setExamples(examples.map((e, j) => (i === j ? { ...e, spam: !e.spam } : e)))
                  }
                >
                  <span>
                    {example.text}{' '}
                    <strong className={example.spam ? 'bad-text' : 'good-text'}>
                      {example.spam ? 'spam' : 'not spam'}
                    </strong>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Pick label="New message" options={TESTS} value={test} onChange={setTest} />
          <table className="llm-table">
            <thead>
              <tr>
                <th scope="col">Word</th>
                <th scope="col">Learned number</th>
              </tr>
            </thead>
            <tbody>
              {words(test).map((word) => {
                const weight = weights.get(word)
                return (
                  <tr key={word}>
                    <td>{word}</td>
                    <td>{weight === undefined ? 'never seen, 0' : signed(weight)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="llm-result" role="status">
            Total {signed(total)}: <strong>{verdict}</strong>
          </p>
          <button type="button" className="button quiet" onClick={() => setExamples(EXAMPLES)}>
            Reset the labels
          </button>
        </div>
      </div>
    </Figure>
  )
}

const signed = (value: number): string => {
  const text = Math.abs(value).toFixed(1)
  return text === '0.0' ? '0' : `${value > 0 ? '+' : '−'}${text}`
}

const MODELS = [
  { value: 0.124, label: 'GPT-2 small, 124M' },
  { value: 8, label: 'Llama 3.1 8B' },
  { value: 70, label: 'Llama 3.1 70B' },
  { value: 405, label: 'Llama 3.1 405B' },
]
const MACHINES = [
  { name: 'Phone with 8 GB', gb: 8 },
  { name: 'Laptop with 32 GB', gb: 32 },
  { name: 'One 80 GB data-centre GPU', gb: 80 },
  { name: 'Server with eight of them', gb: 640 },
]

export function FileFigure() {
  const [size, setSize] = useState(8)
  const [bits, setBits] = useState(16)
  const gb = (size * bits) / 8
  return (
    <Figure
      title="How big is the file, and where does it fit?"
      example={CASES.fileSize}
      drills={[
        {
          title: 'What quantisation does',
          content: (
            <>
              <p>
                Models are usually trained with 16 bits per number. Rounding each one to 8 or 4 bits shrinks the file. At 4
                bits, a number can take only 16 different values, so small groups of numbers share a scale that says what
                those values mean.
              </p>
              <Flow
                title="Rounding a group of numbers to 4 bits"
                example={CASES.rounding}
                steps={[
                  ['0.12, −0.48, 0.31', 'Three of the original numbers.'],
                  ['Find the scale', 'The largest is 0.48. Divided by 7, that gives steps of about 0.069.'],
                  ['2, −7, 5', 'Stored as whole numbers from −8 to 7.'],
                  ['0.14, −0.48, 0.34', 'What the model calculates with. Close, but not the same.'],
                ]}
              />
              <p>At 8 bits the difference is hard to notice. At 4 bits it is usually small, and below that quality drops quickly.</p>
            </>
          ),
        },
        {
          title: 'What is in the download',
          content: (
            <ul className="llm-plain-list">
              <li><strong>Weights:</strong> the numbers, usually as .safetensors files. Nearly all of the size.</li>
              <li><strong>Configuration:</strong> how many layers, how wide, which variant.</li>
              <li><strong>Tokenizer:</strong> the list of text pieces and their numbers.</li>
              <li><strong>Chat template:</strong> how messages are turned into one text.</li>
              <li><strong>Licence:</strong> what you may do with it. “Open weights” does not always mean free for any use.</li>
            </ul>
          ),
        },
      ]}
      caption="Counts only the model’s numbers. Running it also needs room for the conversation, so leave some spare. Fewer bits per number (quantisation) makes the file smaller and the model slightly less accurate."
    >
      <Pick label="Model" options={MODELS} value={size} onChange={setSize} />
      <Pick<number>
        label="Bits per number"
        options={[4, 8, 16, 32]}
        value={bits}
        onChange={setBits}
      />
      <p role="status">
        <span className="big">{gb < 1 ? `${Math.round(gb * 1000)} MB` : `${gb.toFixed(gb < 10 ? 1 : 0)} GB`}</span>{' '}
        = {size < 1 ? `${size * 1000} million` : `${size} billion`} numbers × {bits / 8} bytes
      </p>
      <Bars
        label="Share of memory used on each machine"
        rows={MACHINES.map(({ name, gb: room }) => ({
          label: name,
          size: gb / room,
          shown: gb > room ? 'too big' : percent(gb / room),
          off: gb > room,
        }))}
      />
    </Figure>
  )
}

export function AssistantFigure() {
  const [kind, setKind] = useState<'base' | 'assistant'>('base')
  const question = 'What is the capital of France?'
  return (
    <Figure
      title="The same question, before and after assistant training"
      example={CASES.assistant}
      drills={[
        {
          title: 'How the behaviour is taught',
          content: (
            <>
              <Flow
                title="From base model to assistant"
                example={CASES.baseToAssistant}
                steps={[
                  ['Base model', 'Has read trillions of tokens, and continues any text.'],
                  ['Example chats', 'It trains on conversations with good answers.'],
                  ['Comparisons', 'People or models pick the better of two answers.'],
                  ['Practice', 'It solves problems whose answers can be checked.'],
                  ['Assistant', 'It answers, asks back, declines, and stops at the right place.'],
                ]}
              />
              <p><LessonLink id="training">The training lesson covers each stage.</LessonLink></p>
            </>
          ),
        },
        {
          title: 'What the markers are for',
          content: (
            <p>
              They are special tokens that cannot be typed as normal text. They tell the model who is speaking and where a
              message ends. <LessonLink id="tokens" section="special">See them one by one.</LessonLink>
            </p>
          ),
        },
      ]}
      caption={
        kind === 'base'
          ? 'Real GPT-2 output, always taking the most likely token. It was never trained to answer, only to continue text, and it does not know when to stop.'
          : 'The markers differ between models; these are the ones used by Qwen. The reply is an illustration.'
      }
    >
      <Pick
        label="Model"
        options={[
          { value: 'base', label: 'Base model' },
          { value: 'assistant', label: 'Assistant' },
        ]}
        value={kind}
        onChange={setKind}
      />
      <div role="status">
        {kind === 'base' ? (
          <p className="llm-paper">
            {question}
            <span className="new">
              {'\n\nThe capital of France is Paris.\n\nThe capital of France is Paris.\n\nThe capital of France is Paris. …'}
            </span>
          </p>
        ) : (
          <p className="llm-paper">
            <span className="marker">{'<|im_start|>user\n'}</span>
            {question}
            <span className="marker">{'<|im_end|>\n<|im_start|>assistant\n'}</span>
            <span className="new">Paris.</span>
            <span className="marker">{'<|im_end|>'}</span>
          </p>
        )}
      </div>
      <p>
        {kind === 'base'
          ? 'It continues the document.'
          : 'It still continues a document. The document now looks like a chat, and training taught the model that the next part is a helpful reply followed by an end marker.'}
      </p>
    </Figure>
  )
}

const TASKS = [
  { task: 'Rewrite an email in a friendlier tone', alone: true, why: 'Everything it needs is in the prompt.' },
  { task: 'Say what the weather is right now', alone: false, why: 'Needs live data. The app has to call a weather service.' },
  { task: 'Explain what a mutex is', alone: true, why: 'Widely covered in its training text.' },
  { task: 'Answer from your company’s internal wiki', alone: false, why: 'It never saw those pages. Something has to find them and put them in the prompt.' },
  { task: 'Remember what you told it last week', alone: false, why: 'Nothing is kept between calls. The app has to store it and send it again.' },
  { task: 'Turn a paragraph into JSON', alone: true, why: 'A transformation of text it can see. Still validate the result.' },
  { task: 'Restart a server', alone: false, why: 'It only produces text. Your code has to turn that text into an action.' },
]

export function AloneFigure() {
  const [index, setIndex] = useState(0)
  const [guess, setGuess] = useState<boolean | null>(null)
  const item = TASKS[index]!
  return (
    <Figure
      title="Can the model do this alone?"
      example={CASES.alone}
      drills={[
        {
          title: 'How help is added',
          content: (
            <Flow
              title="Everything arrives as text"
              example={CASES.helpAsText}
              steps={[
                ['Question', '“Where is my order?”'],
                ['Your code looks it up', 'Order 4471: shipped on Tuesday.'],
                ['Prompt', 'Question and data are put into one text.'],
                ['Model', 'It turns the data into a friendly answer.'],
              ]}
              caption="Search, memory and documents all work this way: something outside the model finds the text."
            />
          ),
        },
        {
          title: 'And how does it act?',
          content: (
            <p>
              The model writes a structured request such as “call restart_server with name = web-1”. Your code reads it, checks
              whether it is allowed, and does it. The model itself never touches the server.{' '}
              <LessonLink id="agents" optional>This is how agents work.</LessonLink>
            </p>
          ),
        },
      ]}
    >
      <p className="llm-soft">
        {index + 1} of {TASKS.length}
      </p>
      <p className="big">{item.task}</p>
      <div className="row">
        <button type="button" className="chip" aria-pressed={guess === true} onClick={() => setGuess(true)}>
          Yes, alone
        </button>
        <button type="button" className="chip" aria-pressed={guess === false} onClick={() => setGuess(false)}>
          No, it needs help
        </button>
      </div>
      <div role="status">
        {guess !== null && (
          <p className={`llm-result ${guess === item.alone ? 'good' : 'bad'}`}>
            <strong>{guess === item.alone ? 'Right.' : 'Not quite.'}</strong> {item.why}
          </p>
        )}
      </div>
      <button
        type="button"
        className="button"
        disabled={guess === null}
        onClick={() => {
          setIndex((index + 1) % TASKS.length)
          setGuess(null)
        }}
      >
        {index + 1 === TASKS.length ? 'Start again' : 'Next task'}
      </button>
    </Figure>
  )
}
