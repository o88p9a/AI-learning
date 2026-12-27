import { useState } from 'react'
import { Bars, compact, Figure, Flow, grouped, LessonLink, percent, Pick, Slider, Toggle, visible } from '../ui'
import { CASES } from './cases'
import lens from './gpt2-layers.json'
import { countParameters, SHAPES } from './parameters'

/** GPT-2's best guess if you stop it after each layer. */
export function LayersFigure() {
  const [index, setIndex] = useState(0)
  const [layer, setLayer] = useState(12)
  const example = lens[index] ?? lens[0]!
  const guesses = (example.layers[layer] ?? []) as [string, number][]
  return (
    <Figure
      title="Stop the model early and ask for its guess"
      example={CASES.lens}
      caption="Measured in GPT-2 small by sending each layer’s vector straight to the output step. Researchers call this the logit lens. Early guesses are rough, because early layers are not trained to give answers."
      drills={[
        {
          title: 'How this is measured',
          content: (
            <>
              <p>
                Every layer hands on a vector of the same length, and only the last one is normally
                turned into a prediction. Nothing stops us from doing that earlier.
              </p>
              <Flow
                title="The logit lens"
                example={CASES.logitLens}
                steps={[
                  ['Run layers 1 to N', 'Take the vector of the last token at that point.'],
                  ['Final normalisation', 'Rescale it as the model would after its last layer.'],
                  ['Compare with every token', 'Multiply by the embedding table: one score for each of the 50,257 tokens.'],
                  ['Softmax', 'Scores become the percentages in the figure.'],
                ]}
              />
              <p>
                The method was made popular by the interpretability community as a quick look inside. It
                works well for GPT-2 and less well for some other models, so read it as a hint, not as
                the model’s thoughts.
              </p>
            </>
          ),
        },
        {
          title: 'All layers at once',
          content: (
            <div className="scroll">
              <table className="llm-table">
                <thead>
                  <tr>
                    <th scope="col">Layer</th>
                    <th scope="col">Best guess</th>
                    <th scope="col">Second</th>
                  </tr>
                </thead>
                <tbody>
                  {example.layers.map((row, i) => (
                    <tr key={i}>
                      <td>{i}</td>
                      {(row as [string, number][]).slice(0, 2).map(([token, p]) => (
                        <td key={token}>
                          {visible(token)} <span className="llm-soft">{percent(p)}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        },
      ]}
    >
      <Pick
        label="Text"
        options={lens.map((item, value) => ({ value, label: `${item.prompt} …` }))}
        value={index}
        onChange={setIndex}
      />
      <Slider
        label="Stop after layer"
        shown={layer === 0 ? '0 (only the embedding)' : `${layer} of 12`}
        value={layer}
        min={0}
        max={12}
        onChange={setLayer}
      />
      <Bars
        label="Best guesses at this layer"
        rows={guesses.map(([token, p]) => ({ label: visible(token), size: p, shown: percent(p) }))}
      />
    </Figure>
  )
}

const WORDS = ['The', 'server', 'rejected', 'the', 'request']

export function LayerFigure() {
  const [part, setPart] = useState<'attention' | 'feed'>('attention')
  const [focus, setFocus] = useState(4)
  const x = (i: number) => 60 + i * 120
  const reads = (i: number) => (part === 'attention' ? i <= focus : i === focus)
  return (
    <Figure
      title="Which tokens does each part look at?"
      example={CASES.whoLooks}
      caption={
        part === 'attention'
          ? 'Attention: a token can read itself and everything before it, never what comes after.'
          : 'Feed-forward: each token is processed alone, by the same function. All of them can run at the same time.'
      }
      drills={[
        {
          title: 'Inside attention',
          content: (
            <>
              <Flow
                title="What one attention head does"
                example={CASES.attentionHead}
                steps={[
                  ['Query, key, value', 'Each token makes three vectors: what it looks for, how it can be found, and what it passes on.'],
                  ['Score', 'Compare the query with the key of every earlier token.'],
                  ['Weights', 'Softmax turns the scores into shares that add up to 100%.'],
                  ['Mix', 'Add up the values, each multiplied by its share.'],
                ]}
              />
              <p>
                <LessonLink id="attention">The attention lesson works through each step with numbers.</LessonLink>
              </p>
            </>
          ),
        },
        {
          title: 'Inside feed-forward',
          content: (
            <>
              <Flow
                title="Widen, filter, narrow"
                example={CASES.widen}
                steps={[
                  ['Vector in', '768 numbers in GPT-2 small.'],
                  ['Widen', 'Multiply by a matrix to get 3,072 numbers. Each one measures how well the token matches one learned pattern.'],
                  ['Filter', 'An activation function (GELU, or SwiGLU in newer models) switches off most patterns that do not match.'],
                  ['Narrow', 'A second matrix turns the active patterns back into 768 numbers.'],
                  ['Add', 'The result is added to the token’s stream.'],
                ]}
              />
              <p>
                Without the filter, two matrices in a row would equal one matrix, and stacking layers
                would add nothing.
              </p>
            </>
          ),
        },
        {
          title: 'Why normalise first',
          content: (
            <p>
              Before each part, the vector is rescaled to a standard size. Otherwise values could grow or
              shrink with every layer, and training a stack of 100 would fail. Most current models use
              RMSNorm, which only divides by the vector’s typical size.
            </p>
          ),
        },
      ]}
    >
      <Pick
        label="Part"
        options={[
          { value: 'attention', label: '1. Attention' },
          { value: 'feed', label: '2. Feed-forward' },
        ]}
        value={part}
        onChange={setPart}
      />
      <Pick<number>
        label="Token being updated"
        options={WORDS.map((label, value) => ({ value, label }))}
        value={focus}
        onChange={setFocus}
      />
      <svg
        className="llm-plot"
        viewBox="0 0 600 210"
        role="img"
        aria-label={`${WORDS[focus]} reads ${WORDS.filter((_, i) => reads(i)).join(', ')}`}
      >
        {WORDS.map((word, i) => (
          <g key={i} opacity={reads(i) ? 1 : 0.3}>
            <rect x={x(i) - 58} y="4" width="116" height="42" rx="6" fill="var(--sunken)" />
            <text x={x(i)} y="32" textAnchor="middle">
              {word}
            </text>
            {reads(i) && <path className="curve" d={`M${x(i)} 48C${x(i)} 105 ${x(focus)} 95 ${x(focus)} 158`} />}
          </g>
        ))}
        {WORDS.map((word, i) => (
          <g key={i} opacity={i === focus ? 1 : 0.3}>
            <rect x={x(i) - 58} y="162" width="116" height="42" rx="6" fill={i === focus ? 'var(--accent)' : 'var(--sunken)'} />
            <text x={x(i)} y="190" textAnchor="middle" style={{ fill: i === focus ? 'var(--on-accent)' : undefined }}>
              {word}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}

const FEATURES = ['about computers', 'plural', 'negative event', 'next: “requests”']
const ADDITIONS = [
  { name: 'Embedding of “new”', values: [0, 0, 0, 0.1], note: 'The table knows only the word “new”.' },
  { name: 'Layer 1, attention', values: [0.6, 0, 0, 0], note: 'Reads “server” earlier in the sentence.' },
  { name: 'Layer 1, feed-forward', values: [0, 0.3, 0, 0.1], note: '“reject new” is usually followed by a plural.' },
  { name: 'Layer 2, attention', values: [0, 0, 0.7, 0], note: 'Reads “overloaded” and “reject”.' },
  { name: 'Layer 2, feed-forward', values: [0, 0, 0, 0.7], note: 'Computers, plural, trouble: together they point to “requests”.' },
]

export function StreamFigure() {
  const [step, setStep] = useState(0)
  const totals = FEATURES.map((_, i) =>
    ADDITIONS.slice(0, step + 1).reduce((sum, a) => sum + (a.values[i] ?? 0), 0),
  )
  const addition = ADDITIONS[step]!
  return (
    <Figure
      title="… it starts to reject new ___"
      example={CASES.stream}
      caption="A hand-made illustration with four named features. Real vectors have hundreds to thousands of numbers without names."
      drills={[
        {
          title: 'Why add instead of replace',
          content: (
            <>
              <p>
                Adding keeps earlier information available, so layer 30 can still use what layer 2
                found. It also gives training a direct route: corrections flow back through the additions
                without having to pass through every layer.
              </p>
              <Flow
                title="The stream is like a shared document"
                example={CASES.sharedDocument}
                steps={[
                  ['Read', 'A part reads the whole vector.'],
                  ['Compute', 'It works out what it can contribute.'],
                  ['Append', 'It adds its result. It does not delete, but it can cancel something by adding its negative.'],
                ]}
                loop={{ from: 2, to: 0, label: 'next part' }}
              />
            </>
          ),
        },
        {
          title: 'More features than numbers',
          content: (
            <p>
              A vector of 768 numbers can hold far more than 768 features, if each is a direction instead
              of a single slot and only a few are active at once. This is called superposition. It is the
              main reason you cannot read a model by looking at individual numbers, and why researchers
              train extra models to pull the features apart.
            </p>
          ),
        },
      ]}
    >
      <Bars
        label="Contents of the stream"
        rows={FEATURES.map((label, i) => ({ label, size: totals[i] ?? 0, shown: (totals[i] ?? 0).toFixed(1) }))}
      />
      <p className="llm-result" role="status">
        <strong>{addition.name}:</strong> {addition.note}
      </p>
      <div className="row">
        <button type="button" className="button quiet" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <button type="button" className="button" disabled={step === ADDITIONS.length - 1} onClick={() => setStep(step + 1)}>
          Add the next part
        </button>
      </div>
    </Figure>
  )
}

export function NeuronFigure() {
  const [first, setFirst] = useState(true)
  const [last, setLast] = useState(false)
  const [bias, setBias] = useState(1)
  const sum = Number(first) + Number(last) - bias
  const active = Math.max(0, sum)
  return (
    <Figure
      title="One pattern detector"
      example={CASES.detector}
      caption="Simplified from a real mechanism. Facts are usually spread over many of these, which is why editing one fact in a model is hard."
      drills={[
        {
          title: 'The same thing in matrices',
          content: (
            <>
              <p>
                Each row of the first matrix holds one pattern to look for. Each row of the second holds
                what to add when that pattern matches. The two together work like a soft lookup table.
              </p>
              <Flow
                title="Match, then write"
                example={CASES.matchWrite}
                steps={[
                  ['Token vector', 'Holds “first name Michael” and “last name Jordan” as directions. Attention brought the first name over from the previous token.'],
                  ['Pattern row', 'The dot product is high only if both directions are present.'],
                  ['Bias and filter', 'Subtracting 1 and cutting at zero turns “at least one” into “both”.'],
                  ['Result row', 'Adds the direction for “basketball” to the stream.'],
                ]}
              />
            </>
          ),
        },
        {
          title: 'Does it really work like that?',
          content: (
            <p>
              Research supports the broad picture: feed-forward layers act on recognisable patterns, and
              changing them changes what a model says about a fact. The tidy “one neuron, one fact”
              version is a teaching aid. Most neurons react to several unrelated things.
            </p>
          ),
        },
      ]}
    >
      <Toggle label="Token carries “first name Michael”" checked={first} onChange={setFirst} />
      <Toggle label="Token carries “last name Jordan”" checked={last} onChange={setLast} />
      <Pick<number>
        label="Subtract (the bias)"
        options={[0, 1]}
        value={bias}
        onChange={setBias}
      />
      <p className="equation">
        {Number(first)} + {Number(last)} − {bias} = {String(sum).replace('-', '−')}, after the filter:{' '}
        <strong>{active}</strong>
      </p>
      <p className={`llm-result ${active > 0 ? 'good' : ''}`} role="status">
        {active > 0 ? (
          <>
            The detector fires and adds <strong>“basketball”</strong> to the stream.
            {bias === 0 && !(first && last) && ' Without the bias, any Michael would be a basketball player.'}
          </>
        ) : (
          'The detector stays silent and adds nothing.'
        )}
      </p>
    </Figure>
  )
}

const PARTS = [
  { key: 'feedForward', label: 'Feed-forward', className: 'part-a' },
  { key: 'attention', label: 'Attention', className: 'part-c' },
  { key: 'embeddings', label: 'Embedding table', className: 'part-d' },
  { key: 'output', label: 'Output layer', className: 'part-b' },
  { key: 'norms', label: 'Normalisation', className: 'part-f' },
] as const

export function ParametersFigure() {
  const [model, setModel] = useState('GPT-2 small')
  const shape = SHAPES[model]!
  const counts = countParameters(shape)
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return (
    <Figure
      title="Count them yourself"
      example={CASES.countParameters}
      caption="Calculated from the published sizes of each model."
      drills={[
        {
          title: 'The formula',
          content: (
            <>
              <p>With width d, feed-forward size f, vocabulary V and L layers:</p>
              <ul className="llm-plain-list">
                <li>Embedding table: V × d</li>
                <li>Attention, per layer: four matrices, up to 4 × d × d. Shared key and value heads make two of them smaller.</li>
                <li>Feed-forward, per layer: 2 × d × f, or 3 × d × f with SwiGLU</li>
                <li>Output layer: V × d, or nothing if it reuses the embedding table</li>
              </ul>
              <p>
                For {model}: d = {grouped(shape.width)}, f = {grouped(shape.feedForward)}, V ={' '}
                {grouped(shape.vocabulary)}, L = {shape.layers}.
              </p>
            </>
          ),
        },
        {
          title: 'What does not add parameters',
          content: (
            <p>
              A longer prompt uses the same matrices again, so the count does not depend on context length.
              Neither does the number of heads, which only cuts the same matrices into more slices. Memory
              while running does grow with context: that is the{' '}
              <LessonLink id="attention" section="cache">KV cache</LessonLink>.
            </p>
          ),
        },
      ]}
    >
      <Pick label="Model" options={Object.keys(SHAPES)} value={model} onChange={setModel} />
      <p role="status">
        <span className="big">{compact(total)}</span> parameters: {shape.layers} layers, width{' '}
        {grouped(shape.width)}, {shape.heads} heads
      </p>
      <div className="meter" aria-hidden="true">
        {PARTS.map(({ key, className }) => (
          <span key={key} className={className} style={{ flexGrow: counts[key] }} />
        ))}
      </div>
      <ul className="key-list">
        {PARTS.filter(({ key }) => counts[key] > 0).map(({ key, label, className }) => (
          <li key={key}>
            <i className={className} />
            {label} {percent(counts[key] / total)} ({compact(counts[key])})
          </li>
        ))}
      </ul>
    </Figure>
  )
}

const ROUTES: Record<string, readonly number[]> = {
  def: [1, 4],
  sum: [1, 6],
  '(': [1, 7],
  Paris: [0, 3],
  bonjour: [2, 3],
  42: [5, 6],
}

export function ExpertsFigure() {
  const [token, setToken] = useState('def')
  const active = ROUTES[token] ?? []
  return (
    <Figure
      title="Eight experts, two used per token"
      example={CASES.experts}
      caption="The shape of Mixtral 8x7B: 47 billion parameters stored, about 13 billion used for each token. The routing shown here is invented."
      drills={[
        {
          title: 'How the router decides',
          content: (
            <>
              <Flow
                title="Inside a mixture-of-experts layer"
                example={CASES.router}
                steps={[
                  ['Token vector', 'The same vector a normal feed-forward part would get.'],
                  ['Router', 'One small matrix gives each expert a score.'],
                  ['Keep the top two', 'Softmax over their scores gives two shares, for example 70% and 30%.'],
                  ['Run both experts', 'Each is an ordinary feed-forward network.'],
                  ['Weighted sum', 'The two results are added in those shares.'],
                ]}
              />
              <p>
                The router is trained with the rest of the model. An extra training term keeps the load
                even, otherwise a few experts would get all the work.
              </p>
            </>
          ),
        },
        {
          title: 'What it means for hosting',
          content: (
            <p>
              All experts must be in memory, because the next token may need any of them. You pay for 47
              billion parameters in memory and about 13 billion in computation. That suits a provider with
              many parallel requests better than a laptop.
            </p>
          ),
        },
        {
          title: 'Are experts specialists?',
          content: (
            <p>
              Not in the way the name suggests. Measurements on Mixtral found little specialisation by
              subject. Routing follows surface features such as punctuation or indentation more than topics.
            </p>
          ),
        },
      ]}
    >
      <Pick label="Token" options={Object.keys(ROUTES)} value={token} onChange={setToken} />
      <div className="llm-pieces" role="status" aria-label={`Experts used: ${active.map((i) => i + 1).join(' and ')}`}>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className={`llm-piece ${active.includes(i) ? 'lit' : 'llm-off'}`}>
            Expert {i + 1}
          </span>
        ))}
      </div>
      <Bars
        label="Parameters"
        rows={[
          { label: 'Stored', size: 1, shown: '47B' },
          { label: 'Used per token', size: 12.9 / 46.7, shown: '13B' },
        ]}
      />
    </Figure>
  )
}
