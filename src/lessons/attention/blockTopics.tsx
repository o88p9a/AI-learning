import { CASES } from './cases'
import type { ReactNode } from 'react'
import { FlowDiagram } from '../../components/FlowDiagram'

/** What opens behind each part of the transformer diagram. */
export const BLOCK_TOPICS: Record<'embed' | 'attention' | 'mlp' | 'unembed', ReactNode> = {
  embed: (
    <>
      <p>
        The table has one row per vocabulary entry: 128,256 rows of 4,096 numbers in Llama 3 8B,
        about 525 million parameters. Looking up a row involves no arithmetic.
      </p>
      <FlowDiagram
        title="One token enters the model"
        example={CASES.tokenEnters}
        steps={[
          { id: 'id', label: 'Token id', detail: <p>A whole number from the tokenizer.</p> },
          {
            id: 'row',
            label: 'Table row',
            detail: (
              <p>
                Training moves rows that are used in similar ways close together, so “server” ends
                up nearer to “host” than to “banana”.
              </p>
            ),
          },
          {
            id: 'stream',
            label: 'Start of the stream',
            detail: (
              <p>
                This vector is what every layer adds to. At this point “bank” is the same vector in
                “river bank” and “bank account”. Attention tells them apart.
              </p>
            ),
          },
        ]}
      />
    </>
  ),
  attention: (
    <>
      <p>All 32 heads do this at the same time, each with its own matrices.</p>
      <FlowDiagram
        title="Inside the attention part"
        example={CASES.insideAttention}
        steps={[
          {
            id: 'norm',
            label: 'Normalise',
            detail: (
              <p>
                Rescales each vector to a standard size, which keeps training stable across 32
                layers.
              </p>
            ),
          },
          {
            id: 'project',
            label: 'Project',
            detail: (
              <p>
                4,096 numbers become 32 queries of 128 numbers, and 8 keys and 8 values of the same
                width. Every key and value is shared by 4 query heads.
              </p>
            ),
          },
          {
            id: 'rotate',
            label: 'Rotate',
            detail: <p>Queries and keys are turned by an angle set by their position.</p>,
          },
          {
            id: 'attend',
            label: 'Score and mix',
            detail: <p>Each head compares, masks, applies softmax, and mixes the values.</p>,
            more: (
              <FlowDiagram
                title="Inside one head"
                example={CASES.insideHead}
                steps={[
                  { id: 'dot', label: 'Q·Kᵀ', detail: <p>Every query against every key.</p> },
                  { id: 'scale', label: '÷ √128', detail: <p>Keeps softmax balanced.</p> },
                  { id: 'mask', label: 'Mask', detail: <p>Later tokens become −∞.</p> },
                  { id: 'soft', label: 'Softmax', detail: <p>Each row adds up to 100%.</p> },
                  { id: 'mix', label: '× V', detail: <p>The weighted sum of the values.</p> },
                ]}
              />
            ),
          },
          {
            id: 'join',
            label: 'Join and project',
            detail: (
              <p>
                32 outputs of 128 numbers are joined into 4,096. One last matrix mixes them, and the
                result is added to the stream.
              </p>
            ),
          },
        ]}
      />
    </>
  ),
  mlp: (
    <>
      <p>
        No token sees another here. A common way to picture it: each of the 14,336 inner numbers
        checks for some pattern in the vector, and adds something when it finds it.
      </p>
      <FlowDiagram
        title="Inside the feed-forward part"
        example={CASES.insideFeedForward}
        steps={[
          {
            id: 'norm',
            label: 'Normalise',
            detail: <p>The same rescaling as before attention.</p>,
          },
          [
            {
              id: 'up',
              label: 'Widen',
              detail: <p>A matrix turns 4,096 numbers into 14,336 candidates.</p>,
            },
            {
              id: 'gate',
              label: 'Gate',
              detail: (
                <p>
                  A second matrix of the same size, followed by a smooth on/off curve (SiLU),
                  decides how much of each candidate passes.
                </p>
              ),
            },
          ],
          {
            id: 'times',
            label: 'Multiply',
            detail: (
              <p>Candidates and gates are multiplied one by one. This design is called SwiGLU.</p>
            ),
          },
          {
            id: 'down',
            label: 'Narrow',
            detail: (
              <p>
                A third matrix brings the result back to 4,096 numbers, which are added to the
                stream. Together the three hold about 176 million parameters per layer.
              </p>
            ),
          },
        ]}
      />
    </>
  ),
  unembed: (
    <>
      <p>
        During generation only the last position matters. During training every position is used.
      </p>
      <FlowDiagram
        title="From vector to next token"
        example={CASES.vectorToToken}
        steps={[
          {
            id: 'score',
            label: 'Score the vocabulary',
            detail: (
              <p>One dot product per vocabulary entry. The 128,256 results are called logits.</p>
            ),
          },
          {
            id: 'temperature',
            label: 'Apply temperature',
            detail: (
              <p>Divides the logits. Low values favour the leader, high values even things out.</p>
            ),
          },
          {
            id: 'softmax',
            label: 'Softmax',
            detail: <p>Turns logits into probabilities that add up to 100%.</p>,
          },
          {
            id: 'cut',
            label: 'Cut the tail',
            detail: (
              <p>
                Top-p keeps the most likely tokens until their probabilities reach a limit, such as
                90%, and drops the rest.
              </p>
            ),
          },
          {
            id: 'draw',
            label: 'Draw one',
            detail: <p>A random draw among the tokens that remain.</p>,
          },
        ]}
      />
    </>
  ),
}
