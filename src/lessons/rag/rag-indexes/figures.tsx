import { CASES } from './cases'
import { DiagramFigure } from '../../../components/diagrams/DiagramFrame'
import { useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { DrillButton, useDrillDown } from '../../../components/drill/DrillDown'
import { FlowDiagram } from '../../../components/FlowDiagram'
import { distance, type Point } from '../examples/hnsw'
import { searchIvf } from '../examples/ivf'
import { decode, encode } from '../examples/quantize'
import { exactNearest, random } from '../engine/cloud'
import { BarRows, Choice, compact, Slider } from '../parts'
import { compared, GRAPH, GROUPS, hits, hnswAverage, ivfAverage, POINTS, truth, walk, WANTED } from './data'

const percent = (share: number) => `${Math.round(share * 100)}%`

/** The points, with a question you can move by clicking. */
function Cloud({
  query,
  onMove,
  shape,
  links = [],
  path = [],
  label,
  children,
}: {
  query: Point
  onMove(query: Point): void
  /** Class names for a point, or null to leave it out. */
  shape(id: number): string | null
  links?: readonly (readonly [number, number])[]
  path?: readonly number[]
  label: string
  children?: ReactNode
}) {
  const anywhere = () => onMove([0.08 + Math.random() * 0.84, 0.08 + Math.random() * 0.84])
  const move = (event: MouseEvent<HTMLButtonElement>) => {
    // A key press has no position on the map.
    if (event.detail === 0) return anywhere()
    const box = event.currentTarget.getBoundingClientRect()
    onMove([(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height])
  }
  const at = (id: number) => POINTS[id]!.map((x) => x * 100) as [number, number]
  return (
    <>
      <button type="button" className="cloud" aria-label={`${label} Click to move the question.`} onClick={move}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {children}
        {links.map(([a, b]) => (
          <line key={`${a}-${b}`} className="rag-link" x1={at(a)[0]} y1={at(a)[1]} x2={at(b)[0]} y2={at(b)[1]} />
        ))}
        {path.slice(1).map((id, i) => (
          <line key={i} className="hop" x1={at(path[i]!)[0]} y1={at(path[i]!)[1]} x2={at(id)[0]} y2={at(id)[1]} />
        ))}
        {POINTS.map((_, id) => {
          const kind = shape(id)
          return kind === null ? null : (
            <circle key={id} className={`point ${kind}`} cx={at(id)[0]} cy={at(id)[1]} r={kind.includes('best') ? 1.9 : 1.2} />
          )
        })}
        <path className="question-mark" d={`M${query[0]! * 100} ${query[1]! * 100}m-3 0h6m-3 -3v6`} />
      </svg>
      </button>
      <div className="row">
        <button type="button" className="chip" onClick={anywhere}>
          Move the question
        </button>
        <span className="note-inline">or tap the map</span>
      </div>
    </>
  )
}

const neighbours = (links: Map<number, number[]>) =>
  [...links].flatMap(([a, all]) => all.filter((b) => a < b || !links.get(b)?.includes(a)).map((b) => [a, b] as const))

/* Opening */

type Way = 'all' | 'graph' | 'groups'

const WAYS: Record<Way, { title: string; content: ReactNode }> = {
  all: {
    title: 'Comparing everything',
    content: (
      <>
        <FlowDiagram
          title="Exact search"
          example={CASES.exactSearch}
          steps={[
            { id: 'each', label: 'Measure every vector', detail: <p>Calculate the distance between the question and each stored vector, one after the other.</p> },
            { id: 'keep', label: 'Keep the closest', detail: <p>Hold on to the best few seen so far, and replace the worst of them when a closer one appears.</p> },
            { id: 'done', label: 'Always right', detail: <p>Nothing is skipped, so nothing is missed. The time grows with the number of vectors.</p> },
          ]}
        />
        <p><a href="#/rag-indexes/exact">When this is all you need</a></p>
      </>
    ),
  },
  graph: {
    title: 'Walking a graph',
    content: (
      <>
        <FlowDiagram
          title="Graph search"
          example={CASES.graphSearch}
          steps={[
            { id: 'start', label: 'Start somewhere', detail: <p>Every vector is linked to a few close ones. The search begins at a fixed point.</p> },
            { id: 'look', label: 'Look at the neighbours', detail: <p>Measure the distance from the question to each linked vector.</p> },
            { id: 'move', label: 'Move closer', detail: <p>Go to the closest one that has not been visited.</p> },
            { id: 'stop', label: 'Stop', detail: <p>When no neighbour improves the results, the search ends. Most vectors were never looked at.</p> },
          ]}
          loop={{ from: 2, to: 1, label: 'while it gets closer' }}
        />
        <p><a href="#/rag-indexes/hnsw">Walk it step by step</a></p>
      </>
    ),
  },
  groups: {
    title: 'Searching the nearest groups',
    content: (
      <>
        <FlowDiagram
          title="Group search"
          example={CASES.groupSearch}
          steps={[
            { id: 'before', label: 'Group in advance', detail: <p>All vectors are sorted into groups, each with a centre.</p> },
            { id: 'centres', label: 'Compare the centres', detail: <p>Measure the distance from the question to each centre. There are few of them.</p> },
            { id: 'open', label: 'Open the closest groups', detail: <p>Compare every vector inside them. A close vector just across the border of an unopened group is missed.</p> },
          ]}
        />
        <p><a href="#/rag-indexes/ivf">Change how many groups are opened</a></p>
      </>
    ),
  },
}

export function IndexHero() {
  const [query, setQuery] = useState<Point>([0.42, 0.6])
  const [way, setWay] = useState<Way>('all')
  const steps = walk(query, 10)
  const groups = searchIvf(query, POINTS, GROUPS, 2, WANTED)
  const seen = new Set(
    way === 'all' ? POINTS.keys() : way === 'graph' ? steps.flatMap((s) => [...s.seen.keys()]) : groups.scanned,
  )
  const found = way === 'all' ? truth(query) : way === 'graph' ? steps.at(-1)!.best.slice(0, WANTED) : groups.best
  const work = seen.size + (way === 'groups' ? GROUPS.centres.length : 0)
  return (
    <DiagramFigure title="Three ways to find the closest vectors" heading="h2" example={CASES.hero} className="open-book">
      <Choice
        legend="Search"
        options={[
          { value: 'all', label: 'Compare everything' },
          { value: 'graph', label: 'Walk a graph' },
          { value: 'groups', label: 'Nearest groups' },
        ]}
        value={way}
        onChange={setWay}
      />
      <div className="hero-cloud">
        <div className="rag-stacked">
          <Cloud
            query={query}
            onMove={setQuery}
            shape={(id) => (found.includes(id) ? 'best' : seen.has(id) ? 'seen' : 'idle')}
            label={`${POINTS.length} stored vectors and one question. ${work} were compared.`}
          />
        </div>
        <div className="rag-stacked" role="status">
          <p className="big-number">{work}</p>
          <p>
            distances calculated to find the {WANTED} closest of {POINTS.length} vectors.
          </p>
          <p>
            Found {hits(query, found)} of the {WANTED} that are truly closest.
          </p>
          <p className="hero-note">
            Bright dots are the results. Medium dots were compared, faint ones were never touched.
          </p>
          <div className="row">
            <DrillButton topic={{ title: WAYS[way].title, content: WAYS[way].content }}>How this works</DrillButton>
          </div>
        </div>
      </div>
    </DiagramFigure>
  )
}

/* 1. Exact search */

export function ExactFigure() {
  const [power, setPower] = useState(6)
  const [width, setWidth] = useState(1024)
  const count = Math.round(Number((10 ** power).toPrecision(2)))
  const work = count * width
  const seconds = work / 1e10
  const time = seconds < 0.001 ? 'under 1 ms' : seconds < 1 ? `${Math.round(seconds * 1000)} ms` : `${compact(Number(seconds.toPrecision(2)))} s`
  return (
    <DiagramFigure title="The cost of one exact search" example={CASES.exactCost}>
      <Slider label="Stored vectors" shown={compact(count)} value={power} min={3} max={9} step={0.1} onChange={setPower} />
      <Choice
        legend="Numbers per vector"
        options={[
          { value: '256', label: '256' },
          { value: '1024', label: '1,024' },
          { value: '3072', label: '3,072' },
        ]}
        value={String(width)}
        onChange={(value) => setWidth(Number(value))}
      />
      <dl className="stats" role="status">
        <div><dt>Multiplications</dt><dd>{compact(work)}</dd></div>
        <div><dt>Time on one core</dt><dd>{time}</dd></div>
        <div><dt>Memory</dt><dd>{(work * 4 / 1e9).toPrecision(2)} GB</dd></div>
      </dl>
      <figcaption>
        Assumes 10 billion multiplications per second and four bytes per number. Real hardware varies,
        but the cost always grows in step with the number of vectors.
      </figcaption>
      <div className="row">
        <DrillButton
          topic={{
            title: 'When exact search is the right choice',
            content: (
              <>
                <p>
                  With 20,000 chunks, comparing everything takes a few milliseconds and never misses. You
                  need no index at all.
                </p>
                <FlowDiagram
                  title="Making exact search cheaper"
                  example={CASES.cheaperExact}
                  steps={[
                    { id: 'filter', label: 'Filter first', detail: <p>If a customer only has 5,000 chunks, search just those. A normal database index on the customer id is enough.</p> },
                    { id: 'batch', label: 'Use matrix hardware', detail: <p>One question against all vectors is a single matrix multiplication, which CPUs and GPUs do very quickly.</p> },
                    { id: 'shrink', label: 'Shrink the numbers', detail: <p>Two bytes instead of four halves the memory to read, and reading memory is usually the bottleneck.</p> },
                  ]}
                />
                <p>
                  Keep exact search around in any case. It gives you the true answer to compare a faster
                  index with.
                </p>
              </>
            ),
          }}
        >
          When exact is good enough
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 2. HNSW */

export function HnswFigure() {
  const [query, setQuery] = useState<Point>([0.8, 0.76])
  const [ef, setEf] = useState(5)
  const [step, setStep] = useState(0)
  const layers = useMemo(() => walk(query, ef), [query, ef])
  const average = useMemo(() => hnswAverage(ef), [ef])
  const frames = layers.flatMap((layer, l) => layer.path.map((_, i) => ({ l, i })))
  const now = Math.min(step, frames.length - 1)
  const { l, i } = frames[now]!
  const layer = layers[l]!
  const links = GRAPH.layers[l]!
  const path = layer.path.slice(0, i + 1)
  const done = now === frames.length - 1
  const best = done ? layer.best.slice(0, WANTED) : [path.at(-1)!]
  const reached = new Set(path.flatMap((id) => [id, ...(links.get(id) ?? [])]))
  const restart = (change: () => void) => {
    change()
    setStep(0)
  }
  return (
    <DiagramFigure title={`${l === GRAPH.layers.length - 1 ? 'Bottom layer: every vector' : `Layer $${GRAPH.layers.length - 1 - l}: only $${links.size} vectors`}`} example={CASES.hnsw}>
      <ol className="layer-tabs" aria-label="Layers">
        {GRAPH.layers.map((nodes, index) => (
          <li key={index} aria-current={index === l ? 'step' : undefined} style={{ width: `${40 + index * 30}%` }}>
            {nodes.size}
          </li>
        ))}
      </ol>
      <Cloud
        query={query}
        onMove={(next) => restart(() => setQuery(next))}
        shape={(id) => (!links.has(id) ? null : best.includes(id) ? 'best' : reached.has(id) ? 'seen' : 'idle')}
        links={neighbours(links)}
        path={path}
        label="One layer of the graph and the path walked so far."
      />
      <p role="status">
        {done
          ? `Done after comparing ${compared(layers)} of ${POINTS.length} vectors. It found ${hits(query, best)} of the ${WANTED} closest.`
          : i === 0
            ? l === 0
              ? 'Start at the fixed entry point on the top layer.'
              : 'Drop down a layer and continue from the same vector. There are more neighbours here.'
            : 'Look at all neighbours of this vector, then move on from the closest one not visited yet.'}
      </p>
      <div className="row">
        <button type="button" className="button quiet" disabled={now === 0} onClick={() => setStep(now - 1)}>Back</button>
        <button type="button" className="button" disabled={done} onClick={() => setStep(now + 1)}>Next step</button>
        <button type="button" className="button quiet" disabled={done} onClick={() => setStep(frames.length - 1)}>Skip to the end</button>
      </div>
      <Slider label="Candidates kept (ef)" value={ef} min={1} max={30} onChange={(value) => restart(() => setEf(value))} />
      <dl className="stats">
        <div><dt>Closest five found</dt><dd>{percent(average.recall)}</dd></div>
        <div><dt>Vectors compared</dt><dd>{Math.round(average.work)} of {POINTS.length}</dd></div>
      </dl>
      <figcaption>The two numbers are averages over 60 questions. This is a real HNSW index, built in your browser. A flat map is easy to walk. With 1,000 dimensions, expect to need an ef of 40 to 200.</figcaption>
      <div className="row">
        <DrillButton topic={{ title: 'How the graph is built', content: <HnswBuild /> }}>How the graph is built</DrillButton>
        <DrillButton topic={{ title: 'The three settings', content: <HnswSettings /> }}>The three settings</DrillButton>
      </div>
    </DiagramFigure>
  )
}

function HnswBuild() {
  const [m, setM] = useState(16)
  const total = 1_000_000
  const layers = Array.from({ length: 5 }, (_, level) => ({ level, count: total / m ** level })).filter((x) => x.count >= 1)
  return (
    <>
      <FlowDiagram
        title="Adding one vector"
        example={CASES.addVector}
        steps={[
          { id: 'level', label: 'Draw a top layer', detail: <p>At random, and high layers are rare. With M = 16, one vector in 16 reaches the next layer up. It works like a skip list.</p> },
          { id: 'descend', label: 'Walk down to it', detail: <p>Search from the top as usual, to arrive close to where the new vector belongs.</p> },
          { id: 'collect', label: 'Collect candidates', detail: <p>On each of its layers, find the closest vectors already there. The setting ef_construction says how many to consider.</p> },
          { id: 'link', label: 'Link to a few', detail: <p>Pick up to M of them, spread in different directions. Always taking the very closest would create islands with no way out.</p> },
          { id: 'trim', label: 'Trim the neighbours', detail: <p>Links go both ways. A neighbour that now has too many drops its least useful one.</p> },
        ]}
      />
      <div className="figure">
        <h3>How many of a million vectors reach each layer</h3>
        <Slider label="Links per vector (M)" value={m} min={4} max={64} step={4} onChange={setM} />
        <BarRows rows={layers.toReversed().map(({ level, count }) => ({ label: level === 0 ? 'Bottom' : `Layer ${level}`, value: Math.log10(count) + 0.2, shown: compact(Math.round(count)) }))} />
        <figcaption>Bar lengths are logarithmic. The bottom layer always holds everything.</figcaption>
      </div>
    </>
  )
}

function HnswSettings() {
  return (
    <>
      <div className="figure">
        <div className="scroll">
          <table className="rag-compare">
            <thead><tr><th scope="col">Setting</th><th scope="col">Raise it to get</th><th scope="col">You pay with</th><th scope="col">pgvector default</th></tr></thead>
            <tbody>
              <tr><th scope="row">M</th><td>More routes, so fewer missed results</td><td>Memory, and slower inserts</td><td>16</td></tr>
              <tr><th scope="row">ef_construction</th><td>A better graph</td><td>Build time only</td><td>64</td></tr>
              <tr><th scope="row">ef_search</th><td>Fewer missed results</td><td>Time on every search</td><td>40</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <p>
        Only ef_search can be changed without rebuilding, so tune that first. It must be at least as
        large as the number of results you want.
      </p>
      <p>
        Links cost about 2 × M × 4 bytes per vector. At M = 16 that is 128 bytes, small next to a
        4,096-byte vector.
      </p>
    </>
  )
}

/* 3. IVF */

export function IvfFigure() {
  const [query, setQuery] = useState<Point>([0.52, 0.38])
  const [probes, setProbes] = useState(1)
  const [shown, setShown] = useState(true)
  const result = searchIvf(query, POINTS, GROUPS, probes, WANTED)
  const average = useMemo(() => ivfAverage(probes), [probes])
  const inProbed = new Set(result.scanned)
  return (
    <DiagramFigure title={`Twelve groups, ${probes} searched`} example={CASES.ivf}>
      <Cloud
        query={query}
        onMove={setQuery}
        shape={(id) => (result.best.includes(id) ? 'best' : inProbed.has(id) ? 'seen' : 'idle')}
        label={`Vectors in twelve groups. ${probes} groups were searched.`}
      >
        {shown && GROUPS.centres.map((centre, c) => {
          const reach = Math.max(...GROUPS.lists[c]!.map((id) => distance(POINTS[id]!, centre)))
          return <circle key={c} className={`group ${result.probed.includes(c) ? 'open' : ''}`} cx={centre[0]! * 100} cy={centre[1]! * 100} r={reach * 100 + 1.5} />
        })}
      </Cloud>
      <Slider label="Groups to search (probes)" value={probes} min={1} max={12} onChange={setProbes} />
      <dl className="stats" role="status">
        <div><dt>Found for this question</dt><dd>{hits(query, result.best)} of {WANTED}</dd></div>
        <div><dt>Found on average</dt><dd>{percent(average.recall)}</dd></div>
        <div><dt>Compared on average</dt><dd>{Math.round(average.work)} of {POINTS.length}</dd></div>
      </dl>
      <label className="check"><input type="checkbox" checked={shown} onChange={() => setShown(!shown)} />Show the groups</label>
      <figcaption>Put the question between two groups and search only one. Its true neighbours may sit just across the border.</figcaption>
      <div className="row">
        <DrillButton
          topic={{
            title: 'Building and maintaining the groups',
            content: (
              <>
                <FlowDiagram
                  title="k-means"
                  example={CASES.kmeans}
                  steps={[
                    { id: 'start', label: 'Pick starting centres', detail: <p>Take a few existing vectors as the first guess.</p> },
                    { id: 'assign', label: 'Assign', detail: <p>Every vector joins the group of its nearest centre.</p> },
                    { id: 'move', label: 'Move the centres', detail: <p>Each centre moves to the average of its group.</p> },
                  ]}
                  loop={{ from: 2, to: 1, label: 'until the centres stop moving' }}
                />
                <p>
                  Groups are fixed once built. New vectors join the nearest one, so if your content
                  changes a lot, the groups stop fitting and results get worse. Rebuild from time to time.
                </p>
                <p>
                  For pgvector, its documentation suggests rows ÷ 1,000 groups up to a million rows, and the
                  square root of the rows above that. Since version 1.0 it searches the square root of
                  the number of groups by default.
                </p>
              </>
            ),
          }}
        >
          How groups are made
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 4. Quantization */

const BOOKS: number[][][] = [
  [[0.1, 0.8], [0.7, 0.2], [-0.5, 0.4], [-0.6, -0.6]],
  [[0.9, 0.1], [0.2, -0.7], [-0.3, 0.5], [0.4, 0.6]],
  [[-0.8, 0.1], [0.3, 0.3], [0.6, -0.5], [-0.1, -0.9]],
  [[0.5, 0.5], [-0.4, 0.8], [0.8, -0.2], [-0.7, -0.3]],
]
const SAMPLES = [
  [0.62, 0.31, 0.28, -0.59, -0.71, 0.22, 0.44, 0.61],
  [-0.42, 0.51, 0.81, 0.02, 0.35, 0.18, -0.52, 0.66],
]

export function QuantizeFigure() {
  const [which, setWhich] = useState(0)
  const openTopic = useDrillDown()
  const vector = SAMPLES[which]!
  const codes = encode(vector, BOOKS)
  const restored = decode(codes, BOOKS)
  const pieces = codes.map((code, p) => ({ code, original: vector.slice(p * 2, p * 2 + 2), stored: restored.slice(p * 2, p * 2 + 2) }))
  return (
    <DiagramFigure title="Product quantization on eight numbers" example={CASES.quantize}>
      <div className="rag-pieces">
        {pieces.map((piece, p) => (
          <button
            key={p}
            type="button"
            onClick={() =>
              openTopic({
                title: `Codebook ${p + 1}`,
                content: (
                  <div className="figure">
                    <p>Piece {p + 1} is [{piece.original.join(', ')}]. It is compared with each entry, and the closest one wins.</p>
                    <BarRows
                      rows={BOOKS[p]!.map((entry, i) => ({ label: `Entry ${i}: [${entry.join(', ')}]${i === piece.code ? ', closest' : ''}`, value: distance(entry, piece.original), shown: distance(entry, piece.original).toFixed(2), strong: i === piece.code }))}
                    />
                    <figcaption>
                      Bars show the distance, so shorter is better. A real codebook has 256 entries, found
                      by running k-means on a sample of your vectors.
                    </figcaption>
                  </div>
                ),
              })
            }
          >
            <span className="drillable">Piece {p + 1}</span>
            <span className="nums">{piece.original.join('  ')}</span>
            <span aria-hidden="true">↓</span>
            <b className="code-byte">{piece.code}</b>
            <span aria-hidden="true">↓</span>
            <span className="nums">{piece.stored.join('  ')}</span>
          </button>
        ))}
      </div>
      <p>
        Eight numbers of four bytes (32 bytes) become four codes of one byte (4 bytes). The bottom row is
        what the index still knows.
      </p>
      <div className="row">
        <button type="button" className="chip" onClick={() => setWhich(1 - which)}>Try another vector</button>
      </div>
    </DiagramFigure>
  )
}

export function MemoryFigure() {
  const [power, setPower] = useState(7)
  const count = Math.round(Number((10 ** power).toPrecision(2)))
  const kinds = [
    { label: '4 bytes per number (float32)', bytes: 4096 },
    { label: '2 bytes per number (half precision)', bytes: 2048 },
    { label: '1 byte per number (int8)', bytes: 1024 },
    { label: '1 bit per number (binary)', bytes: 128 },
    { label: 'Product quantization, 64 codes', bytes: 64 },
  ]
  const size = (bytes: number) => {
    const gb = (bytes * count) / 1e9
    return gb >= 1000 ? `${(gb / 1000).toPrecision(2)} TB` : gb >= 1 ? `${Math.round(gb)} GB` : `${Math.max(1, Math.round(gb * 1000))} MB`
  }
  return (
    <DiagramFigure title="Memory for vectors of 1,024 numbers" example={CASES.memory}>
      <Slider label="Stored vectors" shown={compact(count)} value={power} min={5} max={9} step={0.1} onChange={setPower} />
      <BarRows rows={kinds.map((kind) => ({ label: kind.label, value: kind.bytes, shown: size(kind.bytes) }))} />
      <figcaption>Vectors only. Graph links and the text itself come on top.</figcaption>
      <div className="row">
        <DrillButton
          topic={{
            title: 'Search small, then check large',
            content: (
              <>
                <FlowDiagram
                  title="Two passes"
                  example={CASES.twoPasses}
                  steps={[
                    { id: 'coarse', label: 'Search the small vectors', detail: <p>Fast, because everything fits in memory. Ask for more than you need, for example 200 instead of 20.</p> },
                    { id: 'load', label: 'Load 200 originals', detail: <p>Read the full vectors of only those candidates, from disk if necessary.</p> },
                    { id: 'exact', label: 'Compare exactly', detail: <p>Sort the 200 by their true distance and keep 20.</p> },
                  ]}
                />
                <p>
                  The small vectors only have to keep the right answers somewhere among the candidates. The
                  second pass puts them in order. Without it, one bit per number usually loses too much.
                </p>
              </>
            ),
          }}
        >
          How to win accuracy back
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 5. Filters */

const MARKS = (() => {
  const next = random(21)
  return POINTS.map(() => next())
})()

export function FilterFigure() {
  const [query, setQuery] = useState<Point>([0.46, 0.5])
  const [share, setShare] = useState(10)
  const [way, setWay] = useState<'after' | 'iterate' | 'before'>('after')
  const allowed = (id: number) => MARKS[id]! < share / 100
  const order = exactNearest(query, POINTS, POINTS.length)
  const last = order.filter(allowed)[WANTED - 1]
  const enough = last === undefined ? POINTS.length : order.indexOf(last) + 1
  const looked = way === 'after' ? 20 : way === 'iterate' ? enough : order.length
  const pool = order.slice(0, looked)
  const found = pool.filter(allowed).slice(0, WANTED)
  const total = order.filter(allowed).length
  return (
    <DiagramFigure title={`Find ${WANTED} results this user may read`} example={CASES.filter}>
      <Choice
        legend="Filter"
        options={[
          { value: 'after', label: 'After a search for 20' },
          { value: 'iterate', label: 'Keep searching until 5 pass' },
          { value: 'before', label: 'First, then compare all' },
        ]}
        value={way}
        onChange={setWay}
      />
      <Cloud
        query={query}
        onMove={setQuery}
        shape={(id) => `${allowed(id) ? 'allowed' : 'denied'} ${found.includes(id) ? 'best' : way !== 'before' && pool.includes(id) ? 'seen' : ''}`}
        label={`${total} of ${POINTS.length} vectors may be read. ${found.length} results found.`}
      />
      <Slider label="Vectors this user may read" shown={`${share}% (${total} of ${POINTS.length})`} value={share} min={3} max={100} onChange={setShare} />
      <p role="status">
        <b>{found.length} of {Math.min(WANTED, total)} results.</b>{' '}
        {way === 'after'
          ? found.length < Math.min(WANTED, total)
            ? 'The 20 closest vectors were found first, and most of them were then thrown away.'
            : 'Enough of the 20 closest survived. Now lower the share.'
          : way === 'iterate'
            ? `The search went on past ${looked} vectors until enough passed. Rare matches make it slow.`
            : `A normal index picked the ${total} allowed vectors, and all were compared. Exact, and fast while that number is small.`}
      </p>
      <figcaption>Pink vectors may be read, hollow ones may not.</figcaption>
      <div className="row">
        <DrillButton
          topic={{
            title: 'Filtering in production',
            content: (
              <>
                <FlowDiagram
                  title="Pick by how much the filter leaves"
                  example={CASES.pickFilter}
                  steps={[
                    { id: 'few', label: 'Up to a few thousand', detail: <p>Filter first with a normal index, then compare exactly. This suits one small customer in a shared table.</p> },
                    { id: 'some', label: 'A modest share', detail: <p>Use an index that filters while it walks or keeps going until it has enough. Test it with your rarest filter, not the average one.</p> },
                    { id: 'most', label: 'Most of the data', detail: <p>Filtering after the search is fine. Ask for a few more results than you need.</p> },
                    { id: 'fixed', label: 'Always the same filter', detail: <p>Give each customer a separate partition with its own index. Nobody can slow down or see anybody else.</p> },
                  ]}
                />
                <p>
                  In pgvector, HNSW keeps searching by default since version 1.0, released in December
                  2026. In version 0.8 you have to turn it on with{' '}
                  <code>SET hnsw.iterative_scan = strict_order</code>. Before 0.8, the filter always ran
                  afterwards. It gives up after 20,000 vectors by default, so very rare matches can still
                  come back short.
                </p>
              </>
            ),
          }}
        >
          What to use in production
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}

/* 6. Choosing */

export function ChooseIndexFigure() {
  const [power, setPower] = useState(6)
  const [memory, setMemory] = useState(false)
  const count = Math.round(Number((10 ** power).toPrecision(2)))
  const pick =
    count <= 50_000
      ? { name: 'No index', why: 'Exact search takes milliseconds at this size and never misses.' }
      : count <= 50_000_000 && !memory
        ? { name: 'HNSW', why: 'The best balance of speed and accuracy while the vectors fit in memory. Use half precision to double what fits.' }
        : count <= 50_000_000
          ? { name: 'HNSW or IVF on quantized vectors', why: 'Keep small versions in memory and the originals on disk, then compare the best candidates exactly.' }
          : { name: 'A distributed or disk-based index', why: 'At this size, split the data over machines or use an index designed to read from SSD. A managed service is worth its price here.' }
  return (
    <DiagramFigure title="Describe your data" example={CASES.describeData}>
      <Slider label="Vectors of 1,024 numbers" shown={`${compact(count)}, ${compact(count * 4096 / 1e9)} GB`} value={power} min={3} max={9} step={0.1} onChange={setPower} />
      <label className="check"><input type="checkbox" checked={memory} onChange={() => setMemory(!memory)} />They do not fit in memory</label>
      <div className="advice" role="status">
        <h4>{pick.name}</h4>
        <p>{pick.why}</p>
      </div>
      <figcaption>The limits are rough. Hardware and speed targets move them.</figcaption>
      <div className="row">
        <DrillButton
          topic={{
            title: 'HNSW and IVF compared',
            content: (
              <div className="figure">
                <div className="scroll">
                  <table className="rag-compare">
                    <thead><tr><th scope="col">Question to ask</th><th scope="col">HNSW</th><th scope="col">IVF</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">Speed at the same accuracy</th><td>Better</td><td>Good</td></tr>
                      <tr><th scope="row">Build time</th><td>Slow</td><td>Fast</td></tr>
                      <tr><th scope="row">Extra memory</th><td>Links for every vector</td><td>Almost none</td></tr>
                      <tr><th scope="row">Start with an empty table</th><td>Yes</td><td>No, it needs data to form groups</td></tr>
                      <tr><th scope="row">When data changes</th><td>Adapts. Many deletions need cleaning up</td><td>Groups stop fitting. Rebuild</td></tr>
                      <tr><th scope="row">Turn up accuracy with</th><td>ef_search</td><td>probes</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ),
          }}
        >
          HNSW and IVF side by side
        </DrillButton>
        <DrillButton
          topic={{
            title: 'Measure your own index',
            content: (
              <FlowDiagram
                title="A recall test"
                example={CASES.recallTest}
                steps={[
                  { id: 'sample', label: 'Take 200 real questions', detail: <p>From your logs, with the filters real users have.</p> },
                  { id: 'exact', label: 'Search exactly', detail: <p>Turn the index off and store the true top 10 for each.</p> },
                  { id: 'fast', label: 'Search with the index', detail: <p>Same questions, same filters.</p> },
                  { id: 'compare', label: 'Compare', detail: <p>Count how many of the true top 10 came back. Raise ef_search until you reach your target, often 95% or more, and write down the latency.</p> },
                  { id: 'repeat', label: 'Repeat monthly', detail: <p>Recall drifts as the data grows, and nothing raises an error when it does.</p> },
                ]}
              />
            ),
          }}
        >
          Measure your own index
        </DrillButton>
      </div>
    </DiagramFigure>
  )
}
