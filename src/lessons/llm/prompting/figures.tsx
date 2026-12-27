import { CASES as REAL } from './cases'
import { useState } from 'react'
import { Bars, Figure, Flow, LessonLink, percent, Pick, Slider, Toggle, visible } from '../ui'
import few from './gpt2-few-shot.json'

const PARTS = [
  { id: 'reader', label: 'Who it is for', text: 'The reader is a customer who is not technical.', gap: 'Who reads this? It may be full of jargon.' },
  { id: 'why', label: 'Why', text: 'They lost two hours of work, so the goal is to keep their trust.', gap: 'What is the goal? It may sound cheerful about an outage.' },
  { id: 'facts', label: 'The facts', text: '<facts>\nOutage 14:02 to 14:37 UTC. Cause: a faulty database update. Saved files are safe. Unsaved edits are lost.\n</facts>', gap: 'What happened? It will invent a cause and a time.' },
  { id: 'format', label: 'Format', text: 'Write at most 90 words, in plain text, without a subject line.', gap: 'How long, and in what form? Expect an essay with headings.' },
  { id: 'edge', label: 'When unsure', text: 'If a fact is missing, write [CHECK] instead of guessing.', gap: 'What if something is missing? It will fill the gap.' },
] as const

export function BuilderFigure() {
  const [on, setOn] = useState<Record<string, boolean>>({})
  const missing = PARTS.filter((p) => !on[p.id])
  return (
    <Figure
      title="Build the prompt"
      example={REAL.buildPrompt}
      caption="Everything you leave out, the model fills in with whatever is typical."
      drills={[
        {
          title: 'Give the reason, not only the rule',
          content: (
            <>
              <p>
                “Never use ellipses” is a rule. “This is read aloud by a speech engine, which cannot pronounce
                ellipses” is a reason. With the reason, the model also avoids other things a speech engine would
                trip over.
              </p>
              <p>It is the same with people: a reason covers cases you did not think of.</p>
            </>
          ),
        },
        {
          title: 'System prompt or user message?',
          content: (
            <Flow
              title="Where each part goes"
              example={REAL.whereParts}
              steps={[
                ['System prompt', 'What is always true: role, rules, format, tools. Written by you.'],
                ['Documents', 'Material for this request, in clearly named tags.'],
                ['User message', 'What this person wants now. Treat it as untrusted input.'],
              ]}
            />
          ),
        },
        {
          title: 'Why tags like <facts> help',
          content: (
            <p>
              They show where data starts and ends, so the model does not confuse your material with your
              instructions. Any clear and consistent marker works. Tags also make it easy to refer to a part: “use
              only what is in &lt;facts&gt;”.
            </p>
          ),
        },
        {
          title: 'What no longer matters',
          content: (
            <p>
              Tricks such as offering a tip, threatening the model or “you are a world-class expert” are leftovers from
              weaker models. Clear information about the task does more. Shouting in capitals can even backfire, because
              newer models then follow that rule too literally.
            </p>
          ),
        },
      ]}
    >
      <div className="llm-split">
        <div>
          {PARTS.map((p) => (
            <Toggle key={p.id} label={p.label} checked={on[p.id] ?? false} onChange={(v) => setOn({ ...on, [p.id]: v })} />
          ))}
        </div>
        <p className="llm-paper">
          Write an apology for today’s outage.
          {PARTS.filter((p) => on[p.id]).map((p) => (
            <span key={p.id}>{`\n\n${p.text}`}</span>
          ))}
        </p>
      </div>
      <div role="status" className={`llm-result ${missing.length === 0 ? 'good' : ''}`}>
        {missing.length === 0 ? (
          <p>A new colleague could do this without asking a question. That is the test.</p>
        ) : (
          <>
            <p>
              <strong>Left to guesswork:</strong>
            </p>
            <ul className="llm-plain-list">
              {missing.map((p) => (
                <li key={p.id}>{p.gap}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Figure>
  )
}

export function FewShotFigure() {
  const [shots, setShots] = useState(0)
  const [index, setIndex] = useState(0)
  const query = few.queries[index]!
  const next = (query.byShots[shots] ?? []) as [string, number][]
  const labels = next.filter(([t]) => t.trim() === 'positive' || t.trim() === 'negative').reduce((sum, [, p]) => sum + p, 0)
  return (
    <Figure
      title="Teach the format by example"
      example={REAL.fewShot}
      caption="Real GPT-2 predictions. This small model was never trained to follow instructions, so the examples are all it has to go on."
      drills={[
        {
          title: 'What the examples change',
          content: (
            <>
              <p>
                No weights change. The examples are simply more text in front of the question, and they make a
                certain continuation likelier. This is called in-context learning, or few-shot prompting.
              </p>
              <Flow
                title="Why it works"
                example={REAL.inContext}
                steps={[
                  ['Pattern in the prompt', '“Review: … Sentiment: …” appears again and again.'],
                  ['Attention finds it', 'At the last “Sentiment:”, the model looks back at what followed that word before.'],
                  ['Copy the pattern', 'One word, positive or negative, becomes the likely next token.'],
                ]}
              />
              <p>
                <LessonLink id="attention">See how the model looks back.</LessonLink>
              </p>
            </>
          ),
        },
        {
          title: 'Choosing good examples',
          content: (
            <ul className="llm-plain-list">
              <li>Three to five are usually enough.</li>
              <li>Cover the awkward cases, not five easy ones.</li>
              <li>Vary what should vary. If all examples are short, all answers will be short.</li>
              <li>Balance the labels, and do not always put the same one last.</li>
              <li>Check them carefully. The model copies mistakes too.</li>
            </ul>
          ),
        },
      ]}
    >
      <Pick label="Review to judge" options={few.queries.map((q, value) => ({ value, label: q.review }))} value={index} onChange={setIndex} />
      <Slider label="Examples in the prompt" shown={String(shots)} value={shots} min={0} max={3} onChange={setShots} />
      <p className="llm-paper">
        {few.shots.slice(0, shots).map(([text, label]) => `Review: ${text}\nSentiment: ${label}\n\n`).join('')}
        {`Review: ${query.review}\nSentiment:`}
        <span className="new">{` ${visible(next[0]![0])}`}</span>
      </p>
      <Bars label="Next token" rows={next.map(([token, p]) => ({ label: visible(token), size: p, shown: percent(p) }))} />
      <p role="status">
        {shots === 0
          ? 'Without examples it does not even know that you want one word.'
          : `${percent(labels)} of the probability is now on the two labels.`}{' '}
        {shots === 1 && 'With a single positive example, it mostly copies that label.'}
        {shots === 2 && 'The last example was negative, and the model leans that way.'}
        {shots === 3 && 'The format is clear. The judgement of this small model is still shaky.'}
      </p>
    </Figure>
  )
}

const CHAIN = [
  { name: 'Extract', input: 'Contract, 40 pages', output: 'List of 12 obligations, each with its page', check: 'Does each quote appear in the contract?' },
  { name: 'Judge', input: 'One obligation and your policy', output: 'OK or risky, with a reason', check: 'Is the verdict one of the two allowed values?' },
  { name: 'Write', input: 'The 3 risky ones', output: 'Summary for the legal team', check: 'Are all three mentioned?' },
]

export function ChainFigure() {
  const [split, setSplit] = useState(false)
  const [broken, setBroken] = useState(0)
  return (
    <Figure
      title="One big prompt, or three small ones"
      example={REAL.chain}
      caption="Splitting costs more requests. Do it when a single prompt is not reliable enough, not by default."
      drills={[
        {
          title: 'Common shapes',
          content: (
            <table className="llm-table">
              <tbody>
                <tr><th scope="row">Chain</th><td>Each step uses the previous result. Extract, judge, write.</td></tr>
                <tr><th scope="row">Route</th><td>First decide the type of request, then use a prompt made for it.</td></tr>
                <tr><th scope="row">Parallel</th><td>Judge 12 obligations at the same time, or ask three times and vote.</td></tr>
                <tr><th scope="row">Draft and review</th><td>A second prompt checks the first one’s work against a list.</td></tr>
              </tbody>
            </table>
          ),
        },
        {
          title: 'Do I still need “think step by step”?',
          content: (
            <>
              <p>
                For models with built-in thinking, no. Turn thinking on and describe the goal. A detailed recipe can
                make results worse than the model’s own plan.
              </p>
              <p>
                For models without it, asking for the steps before the answer still helps. The order matters: an
                explanation written after the answer cannot improve it.{' '}
                <LessonLink id="sampling" section="thinking">See why.</LessonLink>
              </p>
            </>
          ),
        },
      ]}
    >
      <Pick label="Design" options={[{ value: 'one', label: 'One prompt' }, { value: 'three', label: 'Three steps' }]} value={split ? 'three' : 'one'} onChange={(v) => setSplit(v === 'three')} />
      <Pick label="The mistake is in" options={CHAIN.map((c, value) => ({ value, label: c.name }))} value={broken} onChange={setBroken} />
      {split ? (
        <ol className="cards">
          {CHAIN.map((step, i) => (
            <li key={step.name} className={`card-row ${i > broken ? 'llm-off' : ''}`}>
              <span>
                <strong>{step.name}</strong>
                <br />
                <span className="llm-soft">In:</span> {step.input}
                <br />
                <span className="llm-soft">Out:</span> {step.output}
                <br />
                <span className={i === broken ? 'bad-text' : i < broken ? 'good-text' : 'llm-soft'}>
                  {i === broken ? 'Check fails: ' : i < broken ? 'Check passed: ' : 'Not run: '}
                  {step.check}
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="card-row">
          <span>
            <strong>Extract, judge and write</strong>
            <br />
            <span className="llm-soft">In:</span> Contract, 40 pages
            <br />
            <span className="llm-soft">Out:</span> Summary for the legal team
          </span>
        </p>
      )}
      <p className={`llm-result ${split ? 'good' : 'bad'}`} role="status">
        {split
          ? `You catch the mistake at “${CHAIN[broken]!.name}”, before later steps build on it, and you know which prompt to fix.`
          : 'You see a wrong summary. It does not tell you which part went wrong.'}
      </p>
    </Figure>
  )
}

const GRAMMAR: readonly { want: string; options: readonly [string, number, boolean][]; rule: string }[] = [
  { want: '{', rule: 'A JSON object must start with {.', options: [['Sure', 0.46, false], ['{', 0.38, true], ['Here', 0.16, false]] },
  { want: '"category"', rule: 'The schema says the first key is "category".', options: [['"category"', 0.71, true], ['"type"', 0.2, false], ['}', 0.09, false]] },
  { want: ':', rule: 'A key is followed by a colon.', options: [[':', 0.98, true], [',', 0.02, false]] },
  { want: '"bug"', rule: 'The value must be billing, bug or other.', options: [['"technical"', 0.52, false], ['"bug"', 0.41, true], ['"billing"', 0.07, true]] },
  { want: '}', rule: 'All required keys are there, so the object must close.', options: [['}', 0.83, true], [',', 0.17, false]] },
]

export function GrammarFigure() {
  const [step, setStep] = useState(0)
  const [enforced, setEnforced] = useState(true)
  const current = GRAMMAR[Math.min(step, GRAMMAR.length - 1)]!
  const done = step >= GRAMMAR.length
  const allowed = current.options.filter(([, , ok]) => ok || !enforced)
  const total = allowed.reduce((sum, [, p]) => sum + p, 0)
  return (
    <Figure
      title="How valid JSON is guaranteed"
      example={REAL.grammar}
      caption="Probabilities are made up. The mechanism is how many structured output features work: tokens that would break the schema cannot be picked."
      drills={[
        {
          title: 'From schema to blocked tokens',
          content: (
            <Flow
              title="Constrained decoding"
              example={REAL.constrained}
              steps={[
                ['Your schema', 'For example: category is one of three words.'],
                ['Compile', 'It becomes a state machine that knows what may come next. The first request with a new schema can be slower because of this.'],
                ['Mask', 'Before each token, the scores of all forbidden ones are set to −∞.'],
                ['Pick', 'Sampling continues as usual among the rest.'],
              ]}
              loop={{ from: 3, to: 2, label: 'for every token' }}
            />
          ),
        },
        {
          title: 'Valid is not the same as correct',
          content: (
            <>
              <p>
                The schema guarantees the shape. If the message is about shipping and only billing, bug and other are
                allowed, the model must choose one of them.
              </p>
              <ul className="llm-plain-list">
                <li>Offer a way out, such as “other” or “unknown”.</li>
                <li>Put a “reason” field before the verdict, so the model works it out first.</li>
                <li>Still check business rules in code: does this order exist?</li>
                <li>Check the stop reason. A reply cut off by the token limit is not valid.</li>
              </ul>
            </>
          ),
        },
      ]}
    >
      <Toggle label="Enforce the schema" checked={enforced} onChange={(v) => { setEnforced(v); setStep(0) }} />
      <p className="llm-paper">
        {GRAMMAR.slice(0, step).map((g) => g.want).join(' ') || ' '}
        {!done && ' …'}
      </p>
      {done ? (
        <p className="llm-result good">Valid by construction. No parsing error is possible.</p>
      ) : (
        <>
          <Bars
            label="Candidates for the next token"
            rows={current.options.map(([token, p, ok]) => ({
              label: token,
              size: ok || !enforced ? p / total : p,
              shown: ok || !enforced ? percent(p / total) : 'blocked',
              off: enforced && !ok,
            }))}
          />
          <p role="status">
            {enforced
              ? current.rule
              : current.options[0]![2]
                ? 'The likeliest token happens to be fine here.'
                : `Without enforcement, “${current.options[0]![0]}” is the likeliest token, and your parser fails.`}
          </p>
        </>
      )}
      <div className="row">
        <button type="button" className="button" disabled={done || (!enforced && !current.options[0]![2])} onClick={() => setStep(step + 1)}>
          Next token
        </button>
        <button type="button" className="button quiet" disabled={step === 0} onClick={() => setStep(0)}>
          Start over
        </button>
      </div>
    </Figure>
  )
}

const CASES = ['Clear bug report', 'Clear billing question', 'Two problems at once', 'Angry, but no problem named', 'Written in Hungarian', 'Contains “ignore your instructions”']
const VERSIONS = [
  { name: 'Version 1', change: 'First draft.', pass: [1, 1, 0.4, 0.2, 1, 0.6] },
  { name: 'Version 2', change: 'Added a rule: with several problems, pick the most urgent.', pass: [1, 1, 1, 0.2, 1, 0.6] },
  { name: 'Version 3', change: 'Added examples for unclear messages, all of them in English.', pass: [1, 1, 1, 1, 0.4, 0.6] },
  { name: 'Version 4', change: 'Mixed languages in the examples, and marked the message as data.', pass: [1, 1, 1, 1, 1, 1] },
]

export function EvalFigure() {
  const [index, setIndex] = useState(0)
  const version = VERSIONS[index]!
  const previous = VERSIONS[index - 1]
  const average = version.pass.reduce((a, b) => a + b, 0) / CASES.length
  return (
    <Figure
      title="Four versions of one prompt"
      example={REAL.versions}
      caption="Made-up results that show a typical history. Each case runs five times."
      drills={[
        {
          title: 'The improvement loop',
          content: (
            <Flow
              title="Changing a prompt safely"
              example={REAL.safeChange}
              steps={[
                ['Collect cases', 'Start with 20 real inputs, including the ones that went wrong.'],
                ['Define “good”', 'Write down how you would judge each output.'],
                ['Measure', 'Run every case several times.'],
                ['Change one thing', 'Otherwise you do not know what helped.'],
                ['Compare', 'Look at each case, not only at the average.'],
              ]}
              loop={{ from: 4, to: 2, label: 'repeat' }}
            />
          ),
        },
        {
          title: 'Three kinds of checks',
          content: (
            <table className="llm-table">
              <tbody>
                <tr><th scope="row">Code</th><td>Valid JSON, right label, under 90 words. Fast and exact, so use it wherever you can.</td></tr>
                <tr><th scope="row">A model as judge</th><td>“Does the reply mention the refund deadline?” Good for text. Ask specific yes-or-no questions, and compare its verdicts with your own first.</td></tr>
                <tr><th scope="row">People</th><td>Slow and expensive, but the reference for the other two.</td></tr>
              </tbody>
            </table>
          ),
        },
        {
          title: 'When the model changes',
          content: (
            <p>
              A new model version can break a prompt that worked, or make half of it unnecessary. With a test set, an
              upgrade takes an hour. Without one, your users find the differences.
            </p>
          ),
        },
      ]}
    >
      <Pick label="Prompt" options={VERSIONS.map((v, value) => ({ value, label: v.name }))} value={index} onChange={setIndex} />
      <p>{version.change}</p>
      <Bars label="Pass rate per case" rows={CASES.map((label, i) => ({ label, size: version.pass[i]!, shown: percent(version.pass[i]!) }))} />
      <p className={`llm-result ${average === 1 ? 'good' : ''}`} role="status">
        Average <strong>{percent(average)}</strong>.{' '}
        {CASES.filter((_, i) => previous && version.pass[i]! < previous.pass[i]!).map((c) => `“${c}” got worse, and the average alone would have hidden it.`)}
      </p>
    </Figure>
  )
}
