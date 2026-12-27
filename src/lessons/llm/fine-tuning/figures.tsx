import { useState } from 'react'
import { Bars, compact, Figure, Flow, LessonLink, percent, Slider, Toggle } from '../ui'
import { CASES as REAL } from './cases'
import { adapterSize, fullSize } from './lora'

const QUESTIONS = [
  { id: 'facts', label: 'It lacks facts: internal, recent or per customer' },
  { id: 'format', label: 'It knows enough, but style or format is off' },
  { id: 'tried', label: 'I already tried a clear prompt with good examples' },
  { id: 'volume', label: 'The task is narrow and runs very often' },
  { id: 'data', label: 'I have hundreds of checked examples' },
] as const

function advise(on: Record<string, boolean>) {
  if (!on.facts && !on.format && !on.volume) {
    return { name: 'Improve the prompt', why: 'Nothing here calls for more. State the task clearly, add examples, and measure.' }
  }
  if (on.facts) {
    return {
      name: on.format && on.tried && on.data ? 'RAG, and fine-tuning for the style' : 'RAG',
      why: 'Facts belong in the prompt, where they are current, can be cited, and can differ per user. Fine-tuning would freeze them and still not make them reliable.',
    }
  }
  if (!on.tried) return { name: 'Improve the prompt first', why: 'Three to five good examples in the prompt fix most style and format problems within an hour.' }
  if (!on.data) return { name: 'Collect examples first', why: 'Fine-tuning can only be as good as its examples. You need them for testing anyway.' }
  return {
    name: on.volume ? 'Fine-tune a small model' : 'Fine-tuning is worth a try',
    why: on.volume
      ? 'A small model trained for one narrow task can match a large one at a fraction of the price and waiting time.'
      : 'The behaviour is consistent, prompting was not enough, and you have the data. Compare it with your best prompt before you switch.',
  }
}

export function AdviceFigure() {
  const [on, setOn] = useState<Record<string, boolean>>({ facts: true })
  const advice = advise(on)
  return (
    <Figure
      title="What does your problem need?"
      example={REAL.advice}
      caption="A rule of thumb. Your own measurements decide."
      drills={[
        { title: 'Prompting', content: <><p>Changes the input. It takes minutes, works with every model, and is easy to undo. The limit is the space in the window and the cost of long prompts.</p><p><LessonLink id="prompting">Open the prompting lesson.</LessonLink></p></> },
        { title: 'RAG', content: <><p>Finds relevant text for each question and adds it to the prompt. It takes days to weeks, because search quality needs work. Update a document, and the next answer uses it.</p><p><LessonLink id="rag" optional>Open the RAG lesson.</LessonLink></p></> },
        { title: 'Fine-tuning', content: <p>Changes the weights with more training. It takes weeks including the data, and has to be repeated when you move to a newer model. It is strong for style, format and narrow decisions, and weak for facts.</p> },
        {
          title: 'Why not teach facts by fine-tuning?',
          content: (
            <ul className="llm-plain-list">
              <li>A fact seen a few times is learned unreliably, and mixes with similar ones.</li>
              <li>Teaching facts the model did not know can make it hallucinate more, since it learns to answer beyond its knowledge.</li>
              <li>You cannot cite a source, limit access per user, or delete one fact.</li>
              <li>Every update means another training run.</li>
            </ul>
          ),
        },
      ]}
    >
      <div>
        {QUESTIONS.map((q) => (
          <Toggle key={q.id} label={q.label} checked={on[q.id] ?? false} onChange={(v) => setOn({ ...on, [q.id]: v })} />
        ))}
      </div>
      <div className="llm-result" role="status">
        <p className="big">{advice.name}</p>
        <p>{advice.why}</p>
      </div>
    </Figure>
  )
}

const CASES = [
  { text: 'Answer questions about this week’s cafeteria menu', answer: 'RAG', why: 'The facts change weekly.' },
  { text: 'Tag 5 million tickets a day with one of 12 labels', answer: 'Fine-tuning', why: 'Narrow, stable, very frequent, and past tickets provide the examples.' },
  { text: 'Keep replies under 60 words', answer: 'Prompt', why: 'One sentence in the prompt does it, and code can check the length.' },
  { text: 'Show each customer the status of their own order', answer: 'RAG', why: 'Private, current data per user. Look it up and add it to the prompt.' },
  { text: 'Write in a dialect that examples in the prompt do not capture', answer: 'Fine-tuning', why: 'A consistent style over many situations is what training does well.' },
]

export function CasesFigure() {
  const [index, setIndex] = useState(0)
  const [guess, setGuess] = useState<string | null>(null)
  const item = CASES[index]!
  return (
    <Figure
      title="Which one would you use?"
      example={REAL.whichOne}
      drills={[
        {
          title: 'The three compared',
          content: (
            <div className="scroll">
              <table className="llm-table">
                <thead>
                  <tr><th scope="col">Question</th><th scope="col">Prompt</th><th scope="col">RAG</th><th scope="col">Fine-tuning</th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row">Changes</th><td>Input</td><td>Input, per question</td><td>Weights</td></tr>
                  <tr><th scope="row">Good for</th><td>Instructions</td><td>Facts</td><td>Behaviour</td></tr>
                  <tr><th scope="row">Time to first version</th><td>Minutes</td><td>Days</td><td>Weeks</td></tr>
                  <tr><th scope="row">Updating a fact</th><td>Edit text</td><td>Edit a document</td><td>Train again</td></tr>
                  <tr><th scope="row">Can cite sources</th><td>Yes, if you include them</td><td>Yes</td><td>No</td></tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          title: 'Using two together',
          content: (
            <Flow
              title="A support assistant"
              example={REAL.twoTogether}
              steps={[
                ['Customer question', '“Can I still return this?”'],
                ['Look up', 'The return policy and this customer’s order are added to the prompt.'],
                ['Tuned model', 'Trained on past replies, so it answers in the company’s tone.'],
                ['Check', 'Code confirms the return date before anything is promised.'],
              ]}
            />
          ),
        },
      ]}
    >
      <p className="llm-soft">{index + 1} of {CASES.length}</p>
      <p className="big">{item.text}</p>
      <div className="row">
        {['Prompt', 'RAG', 'Fine-tuning'].map((option) => (
          <button key={option} type="button" className="chip" aria-pressed={guess === option} onClick={() => setGuess(option)}>
            {option}
          </button>
        ))}
      </div>
      <div role="status">
        {guess && (
          <p className={`llm-result ${guess === item.answer ? 'good' : 'bad'}`}>
            <strong>{guess === item.answer ? 'Right.' : `${item.answer} fits better.`}</strong> {item.why}
          </p>
        )}
      </div>
      <button type="button" className="button" disabled={!guess} onClick={() => { setIndex((index + 1) % CASES.length); setGuess(null) }}>
        {index + 1 === CASES.length ? 'Start again' : 'Next case'}
      </button>
    </Figure>
  )
}

export function LoraFigure() {
  const [rank, setRank] = useState(16)
  const width = 4096
  const full = fullSize(width)
  const small = adapterSize(width, rank)
  const strip = 6 + (rank / 128) * 34
  return (
    <Figure
      title="One 4,096 × 4,096 matrix"
      example={REAL.lora}
      caption="The strips are drawn wider than they really are. At rank 16, they would be thinner than a hair here."
      drills={[
        {
          title: 'Why so few numbers are enough',
          content: (
            <>
              <p>
                The model already knows the language and most of the task. Adapting it means shifting its behaviour in a few
                directions, not rewriting everything. The rank is the number of independent directions the change may use.
              </p>
              <Flow
                title="How an input passes through"
                example={REAL.passThrough}
                steps={[
                  ['Input', '4,096 numbers.'],
                  ['Narrow', `The first strip reduces them to ${rank}.`],
                  ['Widen', 'The second strip brings them back to 4,096.'],
                  ['Add', 'The result is added to what the frozen matrix gives.'],
                ]}
              />
              <p>The LoRA paper reported 10,000 times fewer trainable parameters for GPT-3, with similar quality on its tasks.</p>
            </>
          ),
        },
        {
          title: 'One model, many adapters',
          content: (
            <p>
              An adapter is a small file. A server can keep one large model in memory and switch adapters per request, for
              example one per customer or task. Merging an adapter into the weights saves a little time but gives that up.
            </p>
          ),
        },
        {
          title: 'QLoRA',
          content: (
            <p>
              Store the frozen matrix with 4 bits per number and train the adapter in higher precision. This makes it possible
              to fine-tune models with tens of billions of parameters on a single GPU.
            </p>
          ),
        },
      ]}
    >
      <Slider label="Rank" shown={String(rank)} value={rank} min={4} max={128} step={4} onChange={setRank} />
      <svg className="llm-plot" viewBox="0 0 600 210" role="img" aria-label={`A large frozen matrix plus two thin strips of rank ${rank}`}>
        <rect x="10" y="10" width="160" height="160" rx="6" fill="var(--sunken)" stroke="var(--control-line)" />
        <text x="90" y="96" textAnchor="middle">frozen</text>
        <text x="200" y="98" textAnchor="middle">+</text>
        <rect x="235" y="10" width={strip} height="160" rx="3" fill="var(--weight)" />
        <text x={235 + strip + 20} y="98" textAnchor="middle">×</text>
        <rect x={235 + strip + 40} y={90 - strip / 2} width="160" height={strip} rx="3" fill="var(--weight)" />
        <text x="235" y="198">trained</text>
      </svg>
      <Bars
        label="Trainable numbers"
        rows={[
          { label: 'Full fine-tuning', size: 1, shown: compact(full) },
          { label: 'LoRA', size: small / full, shown: compact(small) },
        ]}
      />
      <p role="status">
        LoRA trains <strong>{percent(small / full)}</strong> of the numbers in this matrix.
      </p>
    </Figure>
  )
}

const ROWS = [
  { input: 'Card was charged twice', output: 'billing', bad: null },
  { input: 'App crashes when I open settings', output: 'bug', bad: null },
  { input: 'Charged two times this month', output: 'bug', bad: 'Same meaning as the first row, different label. The model learns that both are fine.' },
  { input: 'Login fails for anna.kovacs@example.com', output: 'bug', bad: 'Contains personal data, which the model can memorise and repeat to someone else.' },
  { input: 'Card was charged twice', output: 'billing', bad: 'An exact copy. It counts double, and if one copy lands in the test set, your score is too good.' },
  { input: 'How do I export my data?', output: 'other', bad: null },
] as const

export function DataFigure() {
  const [marked, setMarked] = useState<readonly number[]>([])
  const [checked, setChecked] = useState(false)
  const right = ROWS.every((row, i) => (row.bad !== null) === marked.includes(i))
  return (
    <Figure
      title="Find the three bad rows"
      example={REAL.badRows}
      drills={[
        {
          title: 'From raw logs to a dataset',
          content: (
            <Flow
              title="Preparing training data"
              example={REAL.prepareData}
              steps={[
                ['Collect', 'Real inputs from your product, where you are allowed to use them.'],
                ['Clean', 'Remove personal data, duplicates and broken rows.'],
                ['Label', 'Write rules for difficult cases, let two people label a sample, and fix the rules where they disagree.'],
                ['Split', 'Set aside a test set before training, separated by customer or date. Never train on it.'],
                ['Train', 'Start with a few hundred rows, and see whether more still help.'],
              ]}
            />
          ),
        },
        {
          title: 'Learning from a bigger model',
          content: (
            <>
              <p>
                In distillation, a large model writes the answers, and a small one is trained on them. The small one is then
                cheap to run for that task.
              </p>
              <p>
                Check a sample by hand, because mistakes are copied. Also read the licence: some providers do not allow their
                output to be used for training other models.
              </p>
            </>
          ),
        },
      ]}
    >
      <ul className="cards">
        {ROWS.map((row, i) => (
          <li key={i}>
            <button
              type="button"
              className="card-row"
              aria-pressed={marked.includes(i)}
              onClick={() => {
                setChecked(false)
                setMarked(marked.includes(i) ? marked.filter((x) => x !== i) : [...marked, i])
              }}
            >
              <span>
                {row.input}: <strong>{row.output}</strong>
              </span>
              {checked && row.bad && <span className="bad-text">{row.bad}</span>}
              {checked && !row.bad && marked.includes(i) && <span className="good-text">This row is fine.</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="row">
        <button type="button" className="button" disabled={marked.length === 0} onClick={() => setChecked(true)}>
          Check
        </button>
        <span role="status">{checked && (right ? 'All three found.' : 'Not quite. The reasons are shown above.')}</span>
      </div>
    </Figure>
  )
}

export function OverfitFigure() {
  const [epoch, setEpoch] = useState(3)
  const train = (e: number) => 0.15 + 1.85 * Math.exp(-0.55 * e)
  const test = (e: number) => 0.55 + 1.45 * Math.exp(-0.75 * e) + 0.012 * e * e
  const x = (e: number) => 40 + e * 54
  const y = (loss: number) => 185 - loss * 85
  const line = (f: (e: number) => number) =>
    Array.from({ length: 41 }, (_, i) => i / 4).map((e, i) => `${i ? 'L' : 'M'}${x(e)} ${y(f(e)).toFixed(1)}`).join('')
  return (
    <Figure
      title="Better on the examples, worse in real life"
      example={REAL.overfit}
      caption="Idealised curves. Real ones are bumpier, but have this shape."
      drills={[
        {
          title: 'From training to release',
          content: (
            <Flow
              title="Do not replace what works too early"
              example={REAL.release}
              steps={[
                ['Train', 'Save a copy of the model after each round.'],
                ['Pick', 'Choose the copy with the lowest loss on held-out examples.'],
                ['Compare', 'Run your own test cases against the best prompt on the original model.', 'The baseline is the point. A fine-tuned model that only beats a weak prompt was not worth it.'],
                ['Check side effects', 'Test general ability and refusals too. Training on a narrow task can weaken both.'],
                ['Release slowly', 'Send a small share of traffic to it, watch, then increase.'],
              ]}
              loop={{ from: 4, to: 0, label: 'failures become new examples' }}
            />
          ),
        },
        {
          title: 'What to do about it',
          content: (
            <ul className="llm-plain-list">
              <li>Stop earlier. One to three passes over the data are often enough.</li>
              <li>Add more varied examples.</li>
              <li>Use a lower rank or a lower learning rate.</li>
            </ul>
          ),
        },
      ]}
    >
      <Slider label="Passes over the training data" shown={String(epoch)} value={epoch} min={0} max={10} onChange={setEpoch} />
      <svg className="llm-plot" viewBox="0 0 600 215" role="img" aria-label={`Training loss ${train(epoch).toFixed(2)}, held-out loss ${test(epoch).toFixed(2)}`}>
        <path className="axis" d="M40 8V190H595" />
        <path className="curve" d={line(train)} />
        <path className="curve-b" d={line(test)} />
        <path className="axis" strokeDasharray="4 4" d={`M${x(epoch)} 8V190`} />
        <circle className="llm-dot" cx={x(epoch)} cy={y(train(epoch))} r="7" />
        <circle className="llm-dot" cx={x(epoch)} cy={y(test(epoch))} r="7" />
      </svg>
      <ul className="key-list">
        <li className="part-a"><i />Loss on training examples {train(epoch).toFixed(2)}</li>
        <li className="part-c"><i />Loss on held-out examples {test(epoch).toFixed(2)}</li>
      </ul>
      <p className={`llm-result ${epoch >= 3 && epoch <= 5 ? 'good' : ''}`} role="status">
        {epoch < 3
          ? 'Both still fall. Keep going.'
          : epoch <= 5
            ? 'About the best point on examples it has not seen.'
            : 'It now memorises the examples, and gets worse on everything else. This is overfitting.'}
      </p>
    </Figure>
  )
}
