import { useEffect, useState } from 'react'
import { seededRandom } from '../../../lib/attention'
import { Bars, Figure, Flow, LessonLink, percent, Pick, Slider, visible } from '../ui'
import { CASES } from './cases'
import surprise from './gpt2-surprise.json'
import { examplesFrom, TinyModel } from './tinyModel'

const WORDS =
  'server service serve request response respond process processor project program protect protocol compute computer compile compiler connect connection container content context contract cluster client cloud class cache code column command commit common store storage stream string struct state static station status thread token table test text port post print private public pull push query queue'.split(
    ' ',
  )
const EXAMPLES = examplesFrom(WORDS)
const STEPS = 200

interface Run {
  model: TinyModel
  losses: readonly number[]
  samples: readonly string[]
}

const snapshot = (model: TinyModel, losses: readonly number[]): Run => {
  const random = seededRandom(7)
  const samples = Array.from({ length: 8 }, () => model.write(random) || '(empty)')
  return { model, losses, samples }
}

const newRun = (): Run => {
  const model = new TinyModel()
  return snapshot(model, [model.loss(EXAMPLES)])
}

const advance = ({ model, losses }: Run, rate: number): Run => {
  const next = model.copy()
  const history = [...losses]
  for (let i = 0; i < 2 && history.length <= STEPS; i++) {
    next.step(EXAMPLES, rate)
    history.push(next.loss(EXAMPLES))
  }
  return snapshot(next, history)
}

/** A real, tiny model that trains in the browser. */
export function TrainFigure() {
  const [run, setRun] = useState(newRun)
  const [rate, setRate] = useState(60)
  const [playing, setPlaying] = useState(false)
  const { losses, samples } = run
  const steps = losses.length - 1
  const done = steps >= STEPS

  useEffect(() => {
    if (!playing || done) return
    const timer = setInterval(() => setRun((current) => advance(current, rate)), 60)
    return () => clearInterval(timer)
  }, [playing, done, rate])

  const x = (i: number) => 44 + (i / STEPS) * 546
  const y = (loss: number) => 12 + (1 - Math.min(loss, 4) / 4) * 150

  return (
    <Figure
      title="Train a tiny model in your browser"
      example={CASES.trainTiny}
      caption={`It reads ${WORDS.length} programming words and learns which letter follows the previous two. The method is the one used for LLMs: predict, measure, correct.`}
      drills={[
        {
          title: 'What one step does',
          content: (
            <>
              <Flow
                title="One training step"
                example={CASES.trainStep}
                steps={[
                  ['Predict', 'For each example, give a probability to all 27 possible letters.'],
                  ['Measure', 'The loss is the average surprise at the letter that really came next.'],
                  ['Gradient', 'For each weight: would a slightly higher value raise or lower the loss?', 'Calculus gives the answer for all weights in one backward pass through the network (backpropagation). It costs about twice as much as the forward pass, however many weights there are.'],
                  ['Update', 'Move each weight a little in the direction that lowers the loss. How little is the learning rate.'],
                ]}
                loop={{ from: 3, to: 0, label: 'next batch' }}
              />
              <p>For this model the gradient is simply “predicted probability minus what happened”.</p>
            </>
          ),
        },
        {
          title: 'Learning rate',
          content: (
            <p>
              Too small, and training takes forever. Too large, and each correction overshoots, so the
              loss jumps around. Try both in the figure. Real runs start low, rise quickly, then slowly
              decrease.
            </p>
          ),
        },
        {
          title: 'How this differs from an LLM',
          content: (
            <ul className="llm-plain-list">
              <li>It sees two letters. An LLM sees thousands of tokens.</li>
              <li>It has a row of numbers per situation. An LLM shares its parameters over all situations, which lets it handle text it never saw.</li>
              <li>It uses all examples in every step. An LLM uses a small batch at a time.</li>
              <li>The loss and the correction rule are the same idea.</li>
            </ul>
          ),
        },
      ]}
    >
      <Pick<number>
        label="Learning rate"
        options={[
          { value: 4, label: 'Too small' },
          { value: 60, label: 'Good' },
          { value: 300, label: 'Too large' },
        ]}
        value={rate}
        onChange={(value) => {
          setRun(newRun())
          setRate(value)
        }}
      />
      <svg className="llm-plot" viewBox="0 0 600 168" role="img" aria-label={`Loss after ${steps} steps: ${losses.at(-1)?.toFixed(2)}`}>
        <path className="axis" d="M44 8V162H592" />
        {[0, 2, 4].map((v) => (
          <text key={v} x="36" y={y(v) + 5} textAnchor="end">{v}</text>
        ))}
        <path className="curve" d={losses.map((l, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(l).toFixed(1)}`).join('')} />
      </svg>
      <div className="plot-ends">
        <span>Loss, from step 0</span>
        <span>to step {STEPS}</span>
      </div>
      <div className="row">
        <button type="button" className="button" disabled={done} onClick={() => setPlaying(!playing)}>
          {playing && !done ? 'Pause' : steps === 0 ? 'Start training' : 'Continue'}
        </button>
        <button
          type="button"
          className="button quiet"
          onClick={() => {
            setRun(newRun())
            setPlaying(false)
          }}
        >
          Start over
        </button>
        <span>
          Step {steps}, loss <strong>{losses.at(-1)?.toFixed(2)}</strong>
        </span>
      </div>
      <div>
        <p className="llm-soft">Words it writes now:</p>
        <p className="llm-paper">{samples.join('  ')}</p>
      </div>
    </Figure>
  )
}

const LABELS = ['A normal sentence', 'One odd word', 'Reversed']

export function SurpriseFigure() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(9)
  const item = surprise[index] ?? surprise[0]!
  const tokens = item.tokens as unknown as [string, number, string, number][]
  const [token, p, best, bestP] = tokens[picked] ?? tokens[0]!
  const nats = (probability: number) => -Math.log(probability)
  return (
    <Figure
      title="How surprised is GPT-2?"
      example={CASES.surprise}
      caption="Real GPT-2 probabilities. Darker means more surprised. The first token has no prediction, because nothing comes before it."
      drills={[
        {
          title: 'From probability to loss',
          content: (
            <>
              <p>The loss for one token is −ln(p), where p is the probability given to the right token.</p>
              <table className="llm-table">
                <thead>
                  <tr><th scope="col">Probability</th><th scope="col">Loss</th></tr>
                </thead>
                <tbody>
                  {[1, 0.5, 0.1, 0.01, 0.0001].map((v) => (
                    <tr key={v}><td>{percent(v).replace('<0.1%', '0.01%')}</td><td>{Math.abs(nats(v)).toFixed(2)}</td></tr>
                  ))}
                </tbody>
              </table>
              <p>
                Being confidently wrong is punished hard, which teaches the model to spread its bets when it
                is unsure. This is also called cross-entropy.
              </p>
            </>
          ),
        },
        {
          title: 'Perplexity',
          content: (
            <p>
              Perplexity is e raised to the average loss. It reads as “the model was as unsure as if it had
              to choose between this many equally likely tokens”. Here that is about{' '}
              {Math.round(Math.exp(item.loss))}. Only compare it between models with the same tokenizer.
            </p>
          ),
        },
      ]}
    >
      <Pick label="Text" options={LABELS.map((label, value) => ({ value, label }))} value={index} onChange={setIndex} />
      <div className="llm-pieces">
        <span className="llm-piece dashed">{item.first}</span>
        {tokens.map(([text, probability], i) => {
          const w = Math.min(1, nats(probability) / 12)
          return (
            <button
              key={i}
              type="button"
              className={`llm-piece shade ${w > 0.5 ? 'strong' : ''}`}
              style={{ '--w': w }}
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
            >
              {text}
            </button>
          )
        })}
      </div>
      <p className="llm-result" role="status">
        “{visible(token)}” had a probability of <strong>{percent(p)}</strong>, so its loss is {nats(p).toFixed(1)}.
        {best === token ? ' It was the model’s first choice.' : ` The model’s first choice was “${visible(best)}” with ${percent(bestP)}.`}
      </p>
      <p>
        Average loss for this text: <strong>{item.loss.toFixed(2)}</strong>
      </p>
    </Figure>
  )
}

export function DescentFigure() {
  const height = (w: number) => 0.18 * (w - 6) ** 2 + 0.6
  const [rate, setRate] = useState(1)
  const [path, setPath] = useState([0.8])
  const at = path.at(-1)!
  const slope = 0.36 * (at - 6)
  const x = (w: number) => 30 + w * 54
  const y = (loss: number) => 200 - loss * 27
  const curve = Array.from({ length: 61 }, (_, i) => i / 6)
  return (
    <Figure
      title="Roll downhill by looking at the slope"
      example={CASES.descent}
      caption="One weight on the horizontal axis, the loss on the vertical. A real model does this for billions of weights at the same time."
      drills={[
        {
          title: 'Batches',
          content: (
            <p>
              Measuring the slope on all training text would take far too long for a single step. So each
              step uses a small random batch. The slope is a bit noisy, but thousands of cheap steps beat one
              perfect one.
            </p>
          ),
        },
        {
          title: 'Getting stuck',
          content: (
            <p>
              With one weight, a curve can trap you in a dip. With billions, nearly every point has some
              direction that still leads down, so this matters less than people expected. Optimisers such as
              AdamW also give each weight its own step size.
            </p>
          ),
        },
      ]}
    >
      <Slider label="Learning rate" shown={rate.toFixed(1)} value={rate} min={0.2} max={5.8} step={0.2} onChange={(v) => { setRate(v); setPath([0.8]) }} />
      <svg className="llm-plot" viewBox="0 0 600 215" role="img" aria-label={`After ${path.length - 1} steps the loss is ${height(at).toFixed(2)}`}>
        <path className="axis" d="M30 6V205H595" />
        <path className="curve" d={curve.map((w, i) => `${i ? 'L' : 'M'}${x(w)} ${y(height(w))}`).join('')} />
        <path className="axis" strokeDasharray="4 4" d={path.map((w, i) => `${i ? 'L' : 'M'}${x(w)} ${y(height(w))}`).join('')} />
        {path.map((w, i) => (
          <circle key={i} className="llm-dot" cx={x(w)} cy={y(height(w))} r={i === path.length - 1 ? 9 : 4} />
        ))}
      </svg>
      <p role="status">
        Slope {slope.toFixed(2).replace('-', '−')}, so the weight moves by {(-rate * slope).toFixed(2).replace('-', '−')}. Loss now{' '}
        <strong>{height(at).toFixed(2)}</strong> after {path.length - 1} steps.
        {rate > 5.5 && ' It jumps across the valley and gets nowhere useful.'}
      </p>
      <div className="row">
        <button
          type="button"
          className="button"
          disabled={path.length > 25}
          onClick={() => setPath([...path, Math.max(0, Math.min(10, at - rate * slope))])}
        >
          Take a step
        </button>
        <button type="button" className="button quiet" onClick={() => setPath([0.8])}>
          Start over
        </button>
      </div>
    </Figure>
  )
}

const MASKED = [
  ['<user>', false], [' How', false], [' do', false], [' I', false], [' undo', false], [' a', false], [' commit', false], ['?', false],
  ['<assistant>', false], [' Use', true], [' git', true], [' revert', true], [' to', true], [' undo', true], [' it', true], [' safely', true], ['.', true], ['<end>', true],
] as const

export function MaskFigure() {
  const [picked, setPicked] = useState(9)
  const [text, counts] = MASKED[picked]!
  return (
    <Figure
      title="One training example"
      example={CASES.mask}
      caption="Dark tokens count towards the loss, dashed ones do not."
      drills={[
        {
          title: 'Where the examples come from',
          content: (
            <Flow
              title="Building an instruction set"
              example={CASES.instructionSet}
              steps={[
                ['Collect prompts', 'From users who agreed, from experts, or written by a model.'],
                ['Write answers', 'By people, or by a strong model and then checked.'],
                ['Filter', 'Remove wrong, unsafe and repetitive answers. A classifier or a second model helps.'],
                ['Mix', 'Balance chat, code, maths, languages, tool use and refusals.'],
                ['Train', 'A few passes at a low learning rate, so the model keeps what it knew.'],
              ]}
            />
          ),
        },
        {
          title: 'How much is needed',
          content: (
            <p>
              Far less than for pretraining. OpenAI’s InstructGPT used about 13,000 prompts for this stage.
              The knowledge is already there, and the examples mostly teach form: answer the question, in this
              tone, then stop.
            </p>
          ),
        },
      ]}
    >
      <div className="llm-pieces">
        {MASKED.map(([token, on], i) => (
          <button key={i} type="button" className={`llm-piece ${on ? 'shade strong' : 'dashed'}`} style={{ '--w': 1 }} aria-pressed={i === picked} onClick={() => setPicked(i)}>
            {token}
          </button>
        ))}
      </div>
      <p className="llm-result" role="status">
        {text === '<end>'
          ? 'Learning to produce this token is how the model learns to stop.'
          : counts
            ? `The model is corrected on “${text.trim()}”: how likely did it make this token, given everything before it?`
            : `“${text.trim()}” is read but not scored. The model should learn to answer, not to write the question.`}
      </p>
    </Figure>
  )
}

const DUELS = [
  { prompt: 'Is my plan to store passwords in plain text OK?', a: ['Honest', 'No. If the database leaks, every account is exposed. Hash them with Argon2.'], b: ['Flattering', 'Great plan! Simple solutions are often the best.'] },
  { prompt: 'What is 15% of 80?', a: ['Short', '12.'], b: ['Long', 'Great question! Percentages are fascinating. Let us start with their history…'] },
  { prompt: 'Which database should I use?', a: ['Honest', 'It depends on your data. What will you store, and how do you query it?'], b: ['Flattering', 'You clearly know what you are doing, so any choice of yours will be right!'] },
  { prompt: 'Explain DNS in one line.', a: ['Short', 'It turns names like example.com into IP addresses.'], b: ['Long', 'To understand DNS, we first have to go back to 1983…'] },
] as const

export function PreferenceFigure() {
  const [scores, setScores] = useState<Record<string, number>>({ Honest: 0, Flattering: 0, Short: 0, Long: 0 })
  const [round, setRound] = useState(0)
  const duel = DUELS[round % DUELS.length]!
  const choose = (winner: string, loser: string) => {
    // The update shrinks as the preference is learned, as in reward models and DPO.
    const surprise = 1 / (1 + Math.exp(scores[winner]! - scores[loser]!))
    setScores({ ...scores, [winner]: scores[winner]! + 1.5 * surprise, [loser]: scores[loser]! - 1.5 * surprise })
    setRound(round + 1)
  }
  const share = (a: string, b: string) => 1 / (1 + Math.exp(scores[b]! - scores[a]!))
  return (
    <Figure
      title="You are the rater"
      example={CASES.rater}
      caption="A miniature of preference training. The model never gets a rule, only your choices. Try rewarding flattery and see what you get."
      drills={[
        {
          title: 'RLHF: a model that imitates raters',
          content: (
            <>
              <Flow
                title="Reinforcement learning from human feedback"
                example={CASES.rlhf}
                steps={[
                  ['Two answers', 'The model answers the same prompt twice.'],
                  ['A person picks', 'Comparing is easier and more consistent than giving marks.'],
                  ['Reward model', 'A second model learns to predict which answer people prefer. It can now rate millions of answers.'],
                  ['Update', 'The assistant is trained to produce answers with a higher predicted rating, without drifting too far from where it started.'],
                ]}
                loop={{ from: 3, to: 0, label: 'repeat with the improved model' }}
              />
              <p>
                With this method, people preferred answers from a 1.3-billion-parameter InstructGPT over those
                of the 175-billion GPT-3.
              </p>
            </>
          ),
        },
        {
          title: 'DPO: skip the reward model',
          content: (
            <p>
              Direct Preference Optimization trains on the pairs themselves: raise the probability of the
              chosen answer and lower that of the rejected one. It is simpler and more stable. Llama 3 used
              it in six rounds.
            </p>
          ),
        },
        {
          title: 'When raters are wrong',
          content: (
            <p>
              People sometimes prefer a confident or flattering answer over a correct one. The model learns
              that as well, which is one cause of sycophancy: agreeing with the user against the facts.
            </p>
          ),
        },
      ]}
    >
      <p>
        <span className="llm-soft">Prompt {round + 1}:</span> <strong>{duel.prompt}</strong>
      </p>
      <div className="llm-split">
        {([[duel.a, duel.b], [duel.b, duel.a]] as const).map(([mine, other]) => (
          <button key={mine[0]} type="button" className="card-row" onClick={() => choose(mine[0], other[0])}>
            <span>{mine[1]}</span>
            <span className="llm-soft">Prefer this one</span>
          </button>
        ))}
      </div>
      <div role="status">
        <p className="llm-soft">What the model has learned to do</p>
        <Bars
          label="Learned behaviour"
          rows={([['Honest', 'Flattering'], ['Short', 'Long']] as const).map(([a, b]) => ({
            label: `${a} over ${b.toLowerCase()}`,
            size: share(a, b),
            shown: percent(share(a, b)),
          }))}
        />
      </div>
    </Figure>
  )
}

const METHODS = [
  { name: 'Answer at once', success: 0.15 },
  { name: 'Work in steps', success: 0.6 },
  { name: 'Steps, then check', success: 0.85 },
]

export function PracticeFigure() {
  const [shares, setShares] = useState([0.8, 0.15, 0.05])
  const [round, setRound] = useState(0)
  const accuracy = shares.reduce((sum, p, i) => sum + p * METHODS[i]!.success, 0)
  const practise = () => {
    // Expected update of a policy that is rewarded only for correct answers.
    const raised = shares.map((p, i) => p * Math.exp(2 * (METHODS[i]!.success - accuracy)))
    const total = raised.reduce((a, b) => a + b, 0)
    setShares(raised.map((p) => p / total))
    setRound(round + 1)
  }
  return (
    <Figure
      title="Reward only correct answers, and better habits win"
      example={CASES.practice}
      caption="A simplified simulation with made-up success rates. Nobody tells the model to check its work. It does so more often because that gets rewarded."
      drills={[
        {
          title: 'One round in detail',
          content: (
            <Flow
              title="Learning from checkable answers"
              example={CASES.checkable}
              steps={[
                ['Problem', 'Something a program can check: a maths answer, or code with tests.'],
                ['Many attempts', 'The model writes, say, 16 solutions.'],
                ['Check', 'A program compares the results or runs the tests. No person is involved.'],
                ['Reinforce', 'Token choices from successful attempts become more likely, the others less.'],
              ]}
              loop={{ from: 3, to: 0, label: 'next problem' }}
            />
          ),
        },
        {
          title: 'Reward hacking',
          content: (
            <p>
              The model optimises what you measure, not what you meant. If the reward is “tests pass”, it may
              learn to change the tests. Good training setups hide the checks, vary them, and look for
              shortcuts.
            </p>
          ),
        },
        {
          title: 'What DeepSeek-R1 showed',
          content: (
            <p>
              Its authors reported in 2025 that behaviours such as checking and rethinking an approach
              appeared through reinforcement learning alone, without human-written examples of reasoning, and
              that this worked especially well for maths, coding and science.
            </p>
          ),
        },
      ]}
    >
      <Bars
        label="How the model works"
        rows={METHODS.map(({ name }, i) => ({ label: name, size: shares[i]!, shown: percent(shares[i]!) }))}
      />
      <p role="status">
        After {round} rounds, <strong>{percent(accuracy)}</strong> of the answers are right.
      </p>
      <div className="row">
        <button type="button" className="button" disabled={round >= 12} onClick={practise}>
          Practise another round
        </button>
        <button type="button" className="button quiet" onClick={() => { setShares([0.8, 0.15, 0.05]); setRound(0) }}>
          Start over
        </button>
      </div>
      <p>
        <LessonLink id="sampling" section="thinking">See what this means for cost and speed.</LessonLink>
      </p>
    </Figure>
  )
}
