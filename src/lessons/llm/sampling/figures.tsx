import { useEffect, useState } from 'react'
import { Bars, Figure, Flow, grouped, LessonLink, percent, Pick, Slider, visible } from '../ui'
import { CASES } from './cases'
import data from './gpt2-logits.json'
import { distribution, draw } from './sample'

const PROMPTS = data.map(({ prompt, top, tail }) => {
  const tokens = top as [string, number][]
  return {
    prompt,
    labels: tokens.map(([token]) => token),
    logits: tokens.map(([, logit]) => logit),
    /** The other ~50,000 tokens as groups: [score, how many]. */
    tail: tail as [number, number][],
  }
})

/** Share that the 40 listed tokens have among all 50,257 at this temperature. */
function listedShare({ logits, tail }: (typeof PROMPTS)[number], temperature: number): number {
  if (temperature === 0) return 1
  const listed = logits.reduce((sum, l) => sum + Math.exp(l / temperature), 0)
  const rest = tail.reduce((sum, [l, n]) => sum + n * Math.exp(l / temperature), 0)
  return listed / (listed + rest)
}

export function SamplerFigure() {
  const [index, setIndex] = useState(2)
  const [temperature, setTemperature] = useState(1)
  const [draws, setDraws] = useState<number[]>([])
  const item = PROMPTS[index]!
  const listed = listedShare(item, temperature)
  const shares = distribution(item.logits, { temperature }).map((p) => p * listed)
  const reset = (update: () => void) => {
    update()
    setDraws([])
  }
  const roll = () =>
    setDraws(Array.from({ length: 20 }, () => (Math.random() < listed ? draw(shares.map((p) => p / listed)) : -1)))
  const tally = [...new Set(draws)]
    .map((i) => ({ i, n: draws.filter((d) => d === i).length }))
    .sort((a, b) => b.n - a.n)

  return (
    <Figure
      title="Roll the dice 20 times"
      example={CASES.dice}
      caption="Real scores from GPT-2 small. “All others” are the remaining 50,217 tokens. Each is very unlikely, but together they add up at high temperature."
      drills={[
        {
          title: 'The formula',
          content: (
            <>
              <p>
                Divide every score by the temperature T, then apply softmax. If one token has 10 times the
                probability of another at T = 1, then:
              </p>
              <ul className="llm-plain-list">
                <li>at T = 0.5, it has 10² = 100 times</li>
                <li>at T = 2, it has √10 ≈ 3.2 times</li>
                <li>at T = 0, the best token always wins</li>
              </ul>
              <p>The order of the tokens never changes, only the gaps.</p>
            </>
          ),
        },
        {
          title: 'Why not always take the best?',
          content: (
            <p>
              For open-ended text, always taking the most likely token tends to give flat, repetitive writing,
              and small base models fall into loops. A likely sentence is also not always made of the likeliest
              word at every step. For extracting data or writing code, low randomness is usually better.
            </p>
          ),
        },
        {
          title: 'Where you can set it',
          content: (
            <p>
              With open models you control everything. Hosted APIs differ: many recent reasoning models from
              OpenAI and Anthropic reject <code>temperature</code> and <code>top_p</code>, or accept only the
              default. Check the documentation for your model, and steer with the prompt instead.
            </p>
          ),
        },
      ]}
    >
      <Pick
        label="Text"
        options={PROMPTS.map(({ prompt }, value) => ({ value, label: `${prompt} …` }))}
        value={index}
        onChange={(v) => reset(() => setIndex(v))}
      />
      <Slider label="Temperature" shown={temperature.toFixed(1)} value={temperature} min={0} max={2} step={0.1} onChange={(v) => reset(() => setTemperature(v))} />
      <Bars
        label="Probabilities"
        rows={[
          ...item.labels.slice(0, 7).map((label, i) => ({ label: visible(label), size: shares[i]!, shown: percent(shares[i]!) })),
          ...[1 - shares.slice(0, 7).reduce((a, b) => a + b, 0)].map((rest) => ({ label: 'all others', size: rest, shown: percent(Math.max(0, rest)), off: true })),
        ]}
      />
      <div className="row">
        <button type="button" className="button" onClick={roll}>
          Draw 20 tokens
        </button>
      </div>
      <p role="status">
        {draws.length > 0 && tally.map(({ i, n }) => `${i < 0 ? 'something rare' : visible(item.labels[i]!)} ×${n}`).join(', ')}
      </p>
    </Figure>
  )
}

export function CutoffFigure() {
  const [index, setIndex] = useState(2)
  const [mode, setMode] = useState<'top-p' | 'top-k'>('top-p')
  const [p, setP] = useState(0.3)
  const [k, setK] = useState(5)
  const item = PROMPTS[index]!
  const listed = listedShare(item, 1)
  const before = distribution(item.logits, { temperature: 1 }).map((x) => x * listed)
  const after = distribution(item.logits, { temperature: 1, ...(mode === 'top-k' ? { topK: k } : { topP: Math.min(1, p / listed) }) })
  const kept = after.filter((x) => x > 0).length
  return (
    <Figure
      title="Who is still in the draw?"
      example={CASES.cutoffs}
      caption="Switch between the texts with the same setting. Top-k always keeps the same number of tokens. Top-p adapts: one candidate when the model is sure, many when it is not."
      drills={[
        {
          title: 'The order of operations',
          content: (
            <Flow
              title="From scores to one token"
              example={CASES.scoresToToken}
              steps={[
                ['Scores', 'One raw score (logit) per token in the vocabulary.'],
                ['Penalties', 'Optional: lower the score of tokens that already appeared, or block some entirely.', 'Blocking by setting a score to −∞ is also how structured output works: at each position, only tokens that keep the JSON valid are allowed.'],
                ['Temperature', 'Divide the scores.'],
                ['Top-k, top-p', 'Drop unlikely tokens.'],
                ['Softmax', 'Share 100% among the rest.'],
                ['Draw', 'Pick one at random, by share.'],
              ]}
              caption="The order varies a little between libraries, so equal settings can behave differently."
            />
          ),
        },
        {
          title: 'Min-p',
          content: (
            <p>
              A newer rule used with open models: keep tokens that have at least, say, 5% of the best token’s
              probability. Like top-p it adapts to how sure the model is, and it holds up better at high
              temperature.
            </p>
          ),
        },
        {
          title: 'What to set in practice',
          content: (
            <p>
              Change temperature or top-p, not both, or you cannot tell which one had the effect. Most
              applications do well with the defaults. If the output is wrong, the prompt or the context is a
              better place to look.
            </p>
          ),
        },
      ]}
    >
      <Pick label="Text" options={PROMPTS.map(({ prompt }, value) => ({ value, label: `${prompt} …` }))} value={index} onChange={setIndex} />
      <Pick label="Rule" options={['top-p', 'top-k']} value={mode} onChange={setMode} />
      {mode === 'top-p' ? (
        <Slider label="Keep tokens until they cover" shown={percent(p)} value={p} min={0.05} max={0.6} step={0.05} onChange={setP} />
      ) : (
        <Slider label="Keep the best" shown={`${k}`} value={k} min={1} max={12} onChange={setK} />
      )}
      <Bars
        label="Tokens still in the draw"
        rows={item.labels.slice(0, 12).map((label, i) => ({
          label: visible(label),
          size: after[i]! > 0 ? after[i]! : before[i]!,
          shown: percent(after[i]! > 0 ? after[i]! : before[i]!),
          off: after[i] === 0,
        }))}
      />
      <p role="status">
        <strong>{kept}</strong> {kept === 1 ? 'token stays' : 'tokens stay'} and share 100%. Faded ones can no longer be picked.
      </p>
    </Figure>
  )
}

const REPLY = ['{', '"name"', ': ', '"Ada"', ', ', '"role"', ': ', '"engineer"', ', ', '"team"', ': ', '"platform"', '}', '<end>']

export function StopFigure() {
  const [limit, setLimit] = useState(9)
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(false)
  const end = Math.min(limit, REPLY.length)
  const finished = shown >= end
  useEffect(() => {
    if (!playing || finished) return
    const timer = setTimeout(() => setShown(shown + 1), 220)
    return () => clearTimeout(timer)
  }, [playing, finished, shown])
  const complete = end === REPLY.length
  return (
    <Figure
      title="Watch the limit cut a reply"
      example={CASES.stop}
      caption="Names of the stop reason differ between APIs, but every API reports one."
      drills={[
        {
          title: 'Reading and writing are different jobs',
          content: (
            <>
              <Flow
                title="Two phases of a request"
                example={CASES.requestPhases}
                steps={[
                  ['Prefill', 'The whole prompt is processed in parallel. Its length sets the time to the first token.'],
                  ['First token', 'The user sees something for the first time.'],
                  ['Decode', 'One pass per token, one after another. The length of the reply sets this time.'],
                  ['Stop', 'An end token, a stop sequence or the token limit.'],
                ]}
                loop={{ from: 2, to: 2, label: 'once per token' }}
              />
              <p>
                Total time ≈ time to first token + output tokens ÷ tokens per second. A shorter reply is the
                surest way to a faster one.
              </p>
            </>
          ),
        },
        {
          title: 'Handling each stop reason',
          content: (
            <table className="llm-table">
              <thead><tr><th scope="col">Stopped because</th><th scope="col">What your code does</th></tr></thead>
              <tbody>
                <tr><td>The model finished</td><td>Use the reply.</td></tr>
                <tr><td>Token limit reached</td><td>Do not parse it. Raise the limit or ask it to continue.</td></tr>
                <tr><td>It wants to call a tool</td><td>Run the tool and send back the result.</td></tr>
                <tr><td>It declined</td><td>Show a clear message. Retrying unchanged rarely helps.</td></tr>
              </tbody>
            </table>
          ),
        },
        {
          title: 'Speculative decoding',
          content: (
            <>
              <Flow
                title="Guess ahead, then check"
                example={CASES.speculative}
                steps={[
                  ['Small model drafts', 'A fast model proposes the next few tokens.'],
                  ['Large model checks', 'It verifies all of them in a single pass.'],
                  ['Keep the good ones', 'Accept up to the first mistake and correct that token.'],
                ]}
                loop={{ from: 2, to: 0, label: 'continue from there' }}
              />
              <p>Done properly, the output has exactly the same probabilities as the large model alone. It only arrives sooner.</p>
            </>
          ),
        },
      ]}
    >
      <Slider label="Maximum output tokens" shown={String(limit)} value={limit} min={3} max={16} onChange={(v) => { setLimit(v); setShown(0); setPlaying(false) }} />
      <p className="llm-paper">
        {REPLY.slice(0, shown).filter((t) => t !== '<end>').join('') || ' '}
      </p>
      <div className="row">
        <button type="button" className="button" disabled={playing && !finished} onClick={() => { setShown(0); setPlaying(true) }}>
          {shown === 0 ? 'Generate' : 'Generate again'}
        </button>
      </div>
      <div role="status">
        {finished && shown > 0 && (
          <p className={`llm-result ${complete ? 'good' : 'bad'}`}>
            <strong>Stop reason: {complete ? 'finished' : 'token limit'}.</strong>{' '}
            {complete
              ? 'The model produced its end token, so the JSON is complete.'
              : 'The JSON is cut off and will not parse. The model did not make a mistake. The limit was too low.'}
          </p>
        )}
      </div>
    </Figure>
  )
}

export function ThinkingFigure() {
  const [thinking, setThinking] = useState(2000)
  const [answer, setAnswer] = useState(300)
  const [speed, setSpeed] = useState(80)
  const total = thinking + answer
  return (
    <Figure
      title="What thinking costs"
      example={CASES.thinking}
      caption="Thinking tokens are usually billed as output tokens, even when the API shows only a summary of them or nothing at all."
      drills={[
        {
          title: 'Why writing helps',
          content: (
            <>
              <p>
                The model does a fixed amount of computation per token. A hard problem may need more than one
                token’s worth. Written steps give it more passes, and each result is in the text for the next
                step to use.
              </p>
              <Flow
                title="17 × 24, one step at a time"
                example={CASES.stepByStep}
                steps={[
                  ['17 × 20 = 340', 'Easy enough for one step.'],
                  ['17 × 4 = 68', 'Also easy.'],
                  ['340 + 68 = 408', 'Uses both results above, read back from the text.'],
                  ['408', 'The answer now only has to be copied.'],
                ]}
              />
            </>
          ),
        },
        {
          title: 'Is the thinking honest?',
          content: (
            <p>
              Not reliably. The written steps help produce the answer, but they are not a log of what happened
              inside. Research has found cases where a model used a hint and did not mention it. Use the steps
              for debugging, not as proof.
            </p>
          ),
        },
        {
          title: 'When to use it',
          content: (
            <ul className="llm-plain-list">
              <li>Worth it: maths, debugging, planning, code across several files, weighing conflicting sources.</li>
              <li>Rarely worth it: classification, extraction, rewriting, autocomplete.</li>
              <li>Most APIs let you set an effort level. Start low, measure, and raise it where it improves results.</li>
            </ul>
          ),
        },
      ]}
    >
      <Slider label="Thinking tokens" shown={grouped(thinking)} value={thinking} min={0} max={20_000} step={500} onChange={setThinking} />
      <Slider label="Answer tokens" shown={grouped(answer)} value={answer} min={50} max={2000} step={50} onChange={setAnswer} />
      <Slider label="Tokens per second" shown={String(speed)} value={speed} min={20} max={300} step={10} onChange={setSpeed} />
      <div className="meter" aria-hidden="true">
        <span className="part-f" style={{ flexGrow: thinking }} />
        <span className="part-a" style={{ flexGrow: answer }} />
      </div>
      <ul className="key-list">
        <li className="part-f"><i />Thinking {percent(thinking / total)}</li>
        <li className="part-a"><i />Answer {percent(answer / total)}</li>
      </ul>
      <p role="status">
        The answer starts after about <strong>{(thinking / speed).toFixed(0)} seconds</strong>, and the output costs{' '}
        <strong>{(total / answer).toFixed(1)} times</strong> as much as the answer alone.
      </p>
    </Figure>
  )
}

export function RoundingFigure() {
  const [order, setOrder] = useState<'first' | 'second'>('first')
  const f = Math.fround
  const [a, b, c] = [f(0.02), f(0.2), f(0.78)]
  const sum = order === 'first' ? f(f(a + b) + c) : f(a + f(b + c))
  return (
    <Figure
      title="The same sum in a different order"
      example={CASES.rounding}
      caption="Computed live with the 32-bit numbers GPUs often use. The rival’s score is chosen to sit right at the edge."
      drills={[
        {
          title: 'Where the order changes',
          content: (
            <>
              <p>
                A server combines many users’ requests into one batch. How many share it changes from moment
                to moment, and with it the way the GPU splits up its additions.
              </p>
              <Flow
                title="From other people’s traffic to your answer"
                example={CASES.traffic}
                steps={[
                  ['Batch size changes', 'More or fewer requests arrive at the same moment.'],
                  ['Different additions', 'The GPU groups the same numbers differently.'],
                  ['Tiny difference', 'A score changes in its last digit.'],
                  ['Tie flips', 'If two tokens were almost equal, the other one wins.'],
                  ['Texts diverge', 'All later tokens build on a different word.'],
                ]}
              />
              <p>
                Thinking Machines ran one prompt 1,000 times at temperature 0 and got 80 different replies. With
                calculations that ignore batch size, all 1,000 were identical, but generation was slower.
              </p>
            </>
          ),
        },
        {
          title: 'What to do about it',
          content: (
            <ul className="llm-plain-list">
              <li>Do not write tests that expect the exact same text. Check properties: valid JSON, right number, required words.</li>
              <li>Run important test cases several times and look at the pass rate.</li>
              <li>If you need the same answer twice, store the first one.</li>
              <li>Pin the model version. Providers update what an alias points to.</li>
            </ul>
          ),
        },
      ]}
    >
      <Pick
        label="Order"
        options={[
          { value: 'first', label: '(0.02 + 0.2) + 0.78' },
          { value: 'second', label: '0.02 + (0.2 + 0.78)' },
        ]}
        value={order}
        onChange={setOrder}
      />
      <div role="status" className="stackable">
        <p className="big">{sum.toFixed(10)}</p>
        <p className="llm-result">
          Rival token’s score: 1.0000000000.{' '}
          {sum < 1 ? <>Lower, so the <strong>rival</strong> is picked.</> : <>Not lower, so <strong>our token</strong> keeps its place.</>}
        </p>
      </div>
      <p>
        <LessonLink id="prompting" section="testing">See how to test prompts when outputs vary.</LessonLink>
      </p>
    </Figure>
  )
}
