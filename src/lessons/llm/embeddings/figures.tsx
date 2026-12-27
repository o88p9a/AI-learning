import { CASES } from './cases'
import { useState } from 'react'
import { Bars, Figure, Flow, LessonLink, Pick, Slider } from '../ui'
import bank from './gpt2-bank.json'
import glove from './glove.json'

const WORDS = glove.words as [word: string, group: string, x: number, y: number][]

const closest = (index: number) =>
  WORDS.map(([word], i) => ({ i, word, score: glove.similarity[index]?.[i] ?? 0 }))
    .filter(({ i }) => i !== index)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

/** Real word vectors, flattened to a map, with the true similarities on demand. */
export function WordMap() {
  const [index, setIndex] = useState(WORDS.findIndex(([word]) => word === 'server'))
  const near = closest(index)
  const [word, group] = WORDS[index]!

  return (
    <Figure
      title="A map of words"
      example={CASES.wordMap}
      caption="Real GloVe vectors, learned from Wikipedia and news text. Each has 50 numbers. The map squeezes them into two, and words are moved apart to stay readable, so trust the lines and scores more than the distances."
      drills={[
        {
          title: 'How were these learned?',
          content: (
            <>
              <Flow
                title="Meaning from company"
                example={CASES.company}
                steps={[
                  ['Count neighbours', 'Go through billions of words, and count which ones appear near each other.'],
                  ['Start random', 'Give each word 50 random numbers.'],
                  ['Adjust', 'Nudge the numbers until two words’ vectors predict how often they appear together.'],
                  ['Result', '“tea” and “coffee” both appear near “cup” and “drink”, so they end up close.'],
                ]}
              />
              <p>Nobody labelled anything. The groups on the map were not given to the algorithm.</p>
            </>
          ),
        },
        {
          title: 'Why is apple next to the computers?',
          content: (
            <p>
              In news text, Apple is mostly a company. All uses of a word share one vector here, so “apple” sits near software,
              and coffee is only its third neighbour. <LessonLink id="embeddings" section="context">Models that read the sentence solve this.</LessonLink>
            </p>
          ),
        },
        {
          title: 'How 50 numbers become a flat map',
          content: (
            <p>
              A method called t-SNE places the points so that close neighbours stay close. Distances between groups, and the
              directions left, right, up and down, mean nothing. Treat such maps as a sketch.
            </p>
          ),
        },
      ]}
    >
      <Pick<string>
        label="Jump to"
        options={['server', 'cat', 'tokyo', 'happy', 'apple', 'violin']}
        value={word}
        onChange={(value) => setIndex(WORDS.findIndex(([w]) => w === value))}
      />
      <svg className="llm-plot word-map" viewBox="0 0 340 470" role="group" aria-label="Map of words, select one">
        {near.map(({ i, score }) => (
          <line
            key={i}
            className="link"
            x1={WORDS[index]![2]}
            y1={WORDS[index]![3] + 6}
            x2={WORDS[i]![2]}
            y2={WORDS[i]![3] + 6}
            strokeWidth={Math.max(1, (score - 0.3) * 6)}
          />
        ))}
        {WORDS.map(([name, , px, py], i) => {
          const picked = i === index || near.some((n) => n.i === i)
          return (
            <g
              key={name}
              className={`map-word ${picked ? 'picked' : 'dim'}`}
              role="button"
              tabIndex={0}
              aria-pressed={i === index}
              aria-label={name}
              onClick={() => setIndex(i)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setIndex(i)
                }
              }}
            >
              <circle cx={px} cy={py + 6} r="16" fill="transparent" />
              <circle className="llm-dot" cx={px} cy={py + 6} r={i === index ? 5 : 3} />
              <text x={px} y={py - 3} textAnchor="middle">
                {name}
              </text>
            </g>
          )
        })}
      </svg>
      <p role="status">
        Closest to <strong>{word}</strong> ({group}):{' '}
        {near.map(({ word: w, score }) => `${w} ${score.toFixed(2)}`).join(', ')}.
      </p>
    </Figure>
  )
}

export function LookupFigure() {
  const vectors = glove.vectors as Record<string, number[]>
  const [word, setWord] = useState('cat')
  const vector = vectors[word] ?? []
  return (
    <Figure
      title="The row behind a word"
      example={CASES.row}
      drills={[
        {
          title: 'The table in a real model',
          content: (
            <>
              <Flow
                title="From word to vector in GPT-2"
                example={CASES.wordToVector}
                steps={[
                  ['“ cat”', 'A piece of text.'],
                  ['3797', 'Its number in the vocabulary.'],
                  ['Row 3797', 'The table has 50,257 rows. This one is copied out.'],
                  ['768 numbers', 'The vector that enters the first layer.'],
                ]}
              />
              <p>In GPT-2 the same table is used again at the end, to turn the last vector into scores for the next token.</p>
            </>
          ),
        },
        {
          title: 'What does each number mean?',
          content: (
            <p>
              Usually nothing by itself. Training never asked for readable columns. Meaning lies in combinations, that is, in
              directions through all the numbers at once.
            </p>
          ),
        },
      ]}
      caption="The first 30 of 50 numbers in the GloVe vector. Blue is positive and pink is negative. GPT-2 uses 768 numbers for each token, and larger models use thousands. A single number rarely has a meaning you could name."
    >
      <Pick label="Word" options={Object.keys(vectors)} value={word} onChange={setWord} />
      <div className="strip-cells" role="img" aria-label={`First 30 numbers for ${word}: ${vector.slice(0, 30).join(', ')}`}>
        {vector.slice(0, 30).map((value, i) => (
          <span
            key={i}
            style={{ '--w': Math.min(1, Math.abs(value) / 1.6) * 0.75, '--tone': value > 0 ? 'var(--query)' : 'var(--key)' }}
          >
            {value.toFixed(1).replace('-', '−')}
          </span>
        ))}
      </div>
      <p className="llm-soft">Compare cat with dog, then with server. Similar words have a similar pattern.</p>
    </Figure>
  )
}

export function AngleFigure() {
  const [degrees, setDegrees] = useState(35)
  const [length, setLength] = useState(1)
  const angle = ((degrees - 0) * Math.PI) / 180
  const cos = Math.cos(angle)
  const point = (a: number, r: number) => [150 + Math.cos(a) * r, 125 - Math.sin(a) * r] as const
  const [ax, ay] = point(0, 105)
  const [bx, by] = point(angle, 105 * length)
  return (
    <Figure
      title="Similarity is the angle between two arrows"
      example={CASES.angle}
      drills={[
        {
          title: 'Calculate one by hand',
          content: (
            <>
              <p>A = [1, 2] and B = [2, 1].</p>
              <Flow
                title="Cosine similarity"
                example={CASES.cosine}
                steps={[
                  ['Multiply and add', '1 × 2 + 2 × 1 = 4'],
                  ['Lengths', 'Both are √(1² + 2²) = √5 ≈ 2.24'],
                  ['Divide', '4 ÷ (2.24 × 2.24) = 0.8'],
                ]}
              />
              <p>If all vectors already have length 1, the division disappears. Many embedding APIs return them that way.</p>
            </>
          ),
        },
        {
          title: 'Why ignore the length?',
          content: (
            <p>
              Move the second slider: the cosine stays the same. The length often reflects how frequent a word is or how long a
              text is, which is not what you want to compare.
            </p>
          ),
        },
      ]}
      caption="Only two of the many dimensions are drawn. The formula is the same for 768."
    >
      <div className="llm-split">
        <svg className="llm-plot angle" viewBox="0 0 300 150" aria-hidden="true">
          <line className="curve" x1="150" y1="125" x2={ax} y2={ay} />
          <circle className="llm-dot" cx={ax} cy={ay} r="6" />
          <line className="curve-b" x1="150" y1="125" x2={bx} y2={by} />
          <circle className="llm-dot" cx={bx} cy={by} r="6" />
          <text x={ax - 8} y={146}>A</text>
          <text x={bx + (bx < 150 ? -18 : 10)} y={by + 4}>B</text>
        </svg>
        <div>
          <Slider label="Angle between them" shown={`${degrees}°`} value={degrees} min={0} max={180} onChange={setDegrees} />
          <Slider label="Length of B" shown={`${length.toFixed(1)}×`} value={length} min={0.3} max={1} step={0.1} onChange={setLength} />
          <p role="status">
            <span className="big">Cosine {cos.toFixed(2).replace('-', '−')}</span>
            <br />
            {cos > 0.8 ? 'Very similar.' : cos > 0.3 ? 'Somewhat related.' : cos > -0.3 ? 'Unrelated.' : 'Opposite directions.'}
          </p>
        </div>
      </div>
    </Figure>
  )
}

const NOTES = [
  'The step from “man” to “woman” also leads from “king” to “queen”.',
  'The step from a country to its capital works for many countries.',
  'Grammar is a direction too: this one is roughly “add -ing”.',
  'The vectors learned a stereotype from the text. That is a real problem when embeddings rank people or CVs.',
  'It does not always work. Here the result is mostly noise.',
]

export function AnalogyFigure() {
  const [index, setIndex] = useState(0)
  const analogy = glove.analogies[index] ?? glove.analogies[0]!
  return (
    <Figure
      title="Arithmetic with words"
      example={CASES.arithmetic}
      drills={[
        {
          title: 'The steps in detail',
          content: (
            <Flow
              title="king − man + woman"
              example={CASES.kingQueen}
              steps={[
                ['king', 'Royal, male, a person, and much more, all mixed into 50 numbers.'],
                ['− man', 'Subtract each number of “man”. This removes much of what they share.'],
                ['+ woman', 'Add each number of “woman”.'],
                ['Search', 'Find the word whose vector points most nearly the same way.'],
              ]}
            />
          ),
        },
        {
          title: 'How much should you trust this?',
          content: (
            <p>
              It is a famous demo, and flattering. The input words are excluded, because the result often stays closest to one of
              them. And it works best for relationships that are very common in text. It shows that directions can carry meaning, not
              that all meaning is arithmetic.
            </p>
          ),
        },
      ]}
      caption={`Real GloVe results. The three input words are left out of the ranking, as is usual for this demo.${analogy.raw !== analogy.near[0]?.[0] ? ` Without that rule, “${analogy.raw}” itself would come first.` : ''}`}
    >
      <Pick
        label="Try"
        options={glove.analogies.map(({ a, b, c }, value) => ({ value, label: `${a} − ${b} + ${c}` }))}
        value={index}
        onChange={setIndex}
      />
      <div role="status" className="stackable">
        <Bars
          label="Closest words"
          rows={analogy.near.map(([word, score]) => ({
            label: String(word),
            size: Number(score),
            shown: Number(score).toFixed(2),
          }))}
        />
        <p>{NOTES[index]}</p>
      </div>
    </Figure>
  )
}

export function BankFigure() {
  const [layer, setLayer] = useState(0)
  const scores = bank.byLayer[layer] ?? []
  return (
    <Figure
      title="What does “bank” mean here?"
      example={CASES.context}
      drills={[
        {
          title: 'How the other words get in',
          content: (
            <>
              <Flow
                title="What happens to “bank”"
                example={CASES.bank}
                steps={[
                  ['Lookup', 'The same vector as in every other sentence.'],
                  ['Attention', '“bank” looks back and collects information, here mainly from “river”.'],
                  ['Add', 'What it collected is added to its vector.'],
                  ['Next layer', 'The updated vector is used, and the process repeats.'],
                ]}
                loop={{ from: 3, to: 1, label: '12 times' }}
              />
              <p><LessonLink id="attention">The attention lesson shows this with numbers.</LessonLink></p>
            </>
          ),
        },
        {
          title: 'Only words before it count',
          content: (
            <p>
              GPT-2 reads from left to right. In “the bank of the river”, the vector for “bank” cannot know about the river yet.
              Models made for search usually read in both directions, which is one reason to use a dedicated embedding model.
            </p>
          ),
        },
      ]}
      caption="Measured in GPT-2 small, comparing its internal vectors for the last word, after subtracting the part that all tokens share."
    >
      <p className="llm-paper">
        The boat drifted to the river <strong>bank</strong>
      </p>
      <Slider
        label="Layer"
        shown={layer === 0 ? '0 (before the first layer)' : `${layer} of 12`}
        value={layer}
        min={0}
        max={11}
        onChange={setLayer}
      />
      <div role="status" className="stackable">
        <p className="llm-soft">Similarity to “bank” in:</p>
        <ul className="cards">
          {bank.sentences.slice(1).map((sentence, i) => (
            <li key={sentence}>
              <span>{sentence}</span>
              <Bars label={sentence} rows={[{ label: i === 0 ? 'river' : 'money', size: scores[i] ?? 0, shown: (scores[i] ?? 0).toFixed(2) }]} />
            </li>
          ))}
        </ul>
        <p>
          {layer === 0
            ? 'All identical: the lookup knows the token, not the sentence.'
            : layer < 4
              ? 'The senses begin to separate.'
              : 'The two river banks stay closer than the river and the money bank.'}
        </p>
      </div>
    </Figure>
  )
}

const DOCS = [
  'Reset your password from the account settings page.',
  'Refunds are paid back to your card within five days.',
  'The office kitchen has free coffee and tea all day.',
]
const QUERIES = [
  { text: 'I forgot my login', scores: [0.4, 0.3, 0.17], note: 'Right answer first, with no word in common.' },
  { text: 'when do I get my money back', scores: [0.31, 0.73, 0.52], note: '“money” is close to “paid” and “card”, so the refund rule wins.' },
  { text: 'something hot to drink', scores: [0.16, 0.48, 0.57], note: 'Correct, but only just. Averaging word vectors is a crude method, and trained embedding models separate results better.' },
]

export function SearchFigure() {
  const [index, setIndex] = useState(0)
  const query = QUERIES[index]!
  const order = DOCS.map((doc, i) => ({ doc, score: query.scores[i] ?? 0 })).sort((a, b) => b.score - a.score)
  return (
    <Figure
      title="Search by meaning"
      example={CASES.search}
      drills={[
        {
          title: 'What a trained embedding model does better',
          content: (
            <>
              <p>Averaging loses word order: “dog bites man” and “man bites dog” get the same vector. A trained model reads the sentence, and learns from pairs:</p>
              <Flow
                title="Contrastive training"
                example={CASES.contrastive}
                steps={[
                  ['A matching pair', 'A question and a passage that answers it.'],
                  ['Many wrong passages', 'Taken from other pairs.'],
                  ['Pull and push', 'Move the matching pair closer together, and the others apart.'],
                ]}
                loop={{ from: 2, to: 0, label: 'millions of pairs' }}
              />
            </>
          ),
        },
        {
          title: 'Choosing a model',
          content: (
            <ul className="llm-plain-list">
              <li>Test on your own questions. Rankings on public benchmarks are only a starting point.</li>
              <li>Check that it supports your languages and the length of your passages.</li>
              <li>Longer vectors need more storage. Some models let you shorten them with little loss.</li>
              <li>Plan for change: a new model means embedding everything again.</li>
            </ul>
          ),
        },
      ]}
      caption="Real scores, from the simplest possible passage vector: the average of its GloVe word vectors."
    >
      <Pick
        label="Search for"
        options={QUERIES.map((q, value) => ({ value, label: q.text }))}
        value={index}
        onChange={setIndex}
      />
      <div role="status" className="stackable">
        <ol className="cards">
          {order.map(({ doc, score }, i) => (
            <li key={doc} className={`card-row ${i === 0 ? '' : 'llm-off'}`}>
              <span>{doc}</span>
              <Bars label={doc} rows={[{ label: 'similarity', size: score, shown: score.toFixed(2) }]} />
            </li>
          ))}
        </ol>
        <p>{query.note}</p>
      </div>
    </Figure>
  )
}
