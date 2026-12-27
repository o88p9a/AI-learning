import { DiagramFigure } from '../../components/diagrams/DiagramFrame'
import { FlowDiagram } from '../../components/FlowDiagram'
import { attend, kvCacheBytes } from '../../lib/attention'
import { Cells } from './calculations'
import { CASES } from './cases'
import { bytes } from './format'
import { embed, HEADS, sentence } from './toyModel'

export const LLAMA = { layers: 32, headWidth: 128, bytesPerNumber: 2 }

/** Builds the cache size up from a single number. */
export function CacheBreakdown({
  kvHeads,
  context,
  sessions,
}: {
  kvHeads: number
  context: number
  sessions: number
}) {
  const { layers, headWidth, bytesPerNumber } = LLAMA
  const vector = headWidth * bytesPerNumber
  const perLayer = 2 * vector * kvHeads
  const perToken = perLayer * layers
  const size = (value: number) => <strong>{bytes(value)}</strong>
  return (
    <FlowDiagram
      title="From one number to the whole cache"
      example={
        sessions > 1
          ? CASES.cacheSize
          : { ...CASES.cacheSize, steps: CASES.cacheSize.steps.slice(0, 5) }
      }
      steps={[
        {
          id: 'vector',
          label: `One key: ${bytes(vector)}`,
          detail: (
            <p>
              {headWidth} numbers of {bytesPerNumber} bytes each: {size(vector)}.
            </p>
          ),
        },
        {
          id: 'pair',
          label: `Key and value: ${bytes(2 * vector)}`,
          detail: <p>Each head stores both, so {size(2 * vector)}.</p>,
        },
        {
          id: 'layer',
          label: `One layer: ${bytes(perLayer)}`,
          detail: (
            <p>
              {kvHeads} key/value {kvHeads === 1 ? 'head' : 'heads'} per layer: {size(perLayer)}.
              This is the factor that sharing heads reduces.
            </p>
          ),
        },
        {
          id: 'token',
          label: `One token: ${bytes(perToken)}`,
          detail: (
            <p>
              All {layers} layers keep their own copy: {size(perToken)} for every token in the
              context.
            </p>
          ),
        },
        {
          id: 'context',
          label: `One conversation: ${bytes(perToken * context)}`,
          detail: (
            <p>
              {context.toLocaleString('en')} tokens: {size(perToken * context)}.
            </p>
          ),
        },
        ...(sessions > 1
          ? [
              {
                id: 'all',
                label: `${sessions} conversations: ${bytes(kvCacheBytes({ ...LLAMA, kvHeads }, context) * sessions)}`,
                detail: (
                  <p>Conversations do not share a cache unless they start with the same text.</p>
                ),
              },
            ]
          : []),
      ]}
    />
  )
}

/** What the cache holds for one token of the example sentence. */
export function CacheEntry({ index }: { index: number }) {
  const tokens = sentence('overloaded')
  const { keys, values } = attend(tokens.map(embed), HEADS.describes.weights)
  return (
    <>
      <p>
        The cache keeps two short vectors for “{tokens[index]}”. The embedding and the query are no
        longer needed: only later tokens will ask questions, and they bring their own queries.
      </p>
      <DiagramFigure title="One key and one value" example={CASES.cacheEntry}>
        <table className="numbers sum">
          <tbody>
            <tr>
              <th scope="row">Key</th>
              <Cells values={keys[index] ?? []} kind="key" />
            </tr>
            <tr>
              <th scope="row">Value</th>
              <Cells values={values[index] ?? []} kind="value" />
            </tr>
          </tbody>
        </table>
        <figcaption>
          That is one head in one layer of the toy model. Llama 3 8B stores 8 such pairs of 128
          numbers in each of its 32 layers, {bytes(kvCacheBytes({ ...LLAMA, kvHeads: 8 }, 1))} per
          token.
        </figcaption>
      </DiagramFigure>
    </>
  )
}
