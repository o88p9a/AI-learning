import { CASES } from './cases'
import { FlowDiagram, type FlowNode } from '../../components/FlowDiagram'

export const REQUEST_STEPS: readonly FlowNode[] = [
  {
    id: 'tokenize',
    label: 'Split into tokens',
    facts: {
      in: 'Text',
      out: 'A list of numbers',
      risk: 'the tokenizer does not belong to the model',
    },
    detail: <p>The prompt becomes a list of token ids. This runs on the CPU and is almost free.</p>,
    more: (
      <>
        <p>
          A token is a common piece of text: a short word, part of a long word, or punctuation.
          English averages very roughly four characters per token.
        </p>
        <FlowDiagram
          title="From text to vectors"
          example={CASES.textToVectors}
          steps={[
            { id: 'text', label: 'Text', detail: <p>“The server rejected”</p> },
            {
              id: 'pieces',
              label: 'Pieces',
              detail: (
                <p>
                  The tokenizer splits the text with a fixed list of merges learned once, before
                  training: “The”, “ server”, “ rejected”. Spaces belong to the piece that follows.
                </p>
              ),
            },
            {
              id: 'ids',
              label: 'Ids',
              detail: (
                <p>
                  Each piece has a number in the vocabulary. The model only ever sees these numbers,
                  which is why it can struggle to count letters in a word.
                </p>
              ),
            },
            {
              id: 'vectors',
              label: 'Vectors',
              detail: (
                <p>
                  Each id selects one row of the embedding table. In Llama 3 8B that row holds 4,096
                  numbers.
                </p>
              ),
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'prefill',
    label: 'Prefill',
    facts: {
      in: 'All prompt tokens at once',
      out: 'A filled cache and the first new token',
      cost: 'Computing power: this is most of the wait before the first word',
      risk: 'a long prompt holds up everyone else’s next token',
    },
    detail: (
      <p>
        All prompt tokens go through the model together. This fills the KV cache and gives the first
        output token, so it sets the time to first token.
      </p>
    ),
    more: (
      <>
        <p>
          Prefill is limited by arithmetic, and GPUs are good at doing the same arithmetic for many
          tokens at once. A prompt twice as long takes about twice as long to prefill, and somewhat
          more once attention dominates.
        </p>
        <FlowDiagram
          title="Inside prefill"
          example={CASES.insidePrefill}
          steps={[
            {
              id: 'reuse',
              label: 'Check for a cached prefix',
              detail: (
                <p>
                  If an earlier request began with exactly the same tokens, their keys and values
                  can be reused. The match has to start at the first token.
                </p>
              ),
            },
            {
              id: 'layers',
              label: 'Run all layers',
              detail: (
                <p>
                  The remaining prompt tokens pass through every layer together. Each layer stores
                  its keys and values.
                </p>
              ),
            },
            {
              id: 'last',
              label: 'Read the last position',
              detail: (
                <p>
                  Only the scores at the last position are needed, because they predict the first
                  new token.
                </p>
              ),
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'decode',
    label: 'Decode one token',
    facts: {
      in: 'One token and the cache',
      out: 'One new token',
      cost: 'Memory traffic: all weights are read for every pass',
      risk: 'the cache fills the GPU and requests have to queue',
    },
    detail: (
      <p>
        The newest token goes through the model and reads the whole cache. Memory speed, not
        arithmetic, is usually the limit here.
      </p>
    ),
    more: (
      <>
        <p>
          To produce one token, the GPU reads all the model’s weights and the whole cache from
          memory, but does little arithmetic on them. That is why servers run many requests in one
          batch: the weights are read once and used for all of them.
        </p>
        <FlowDiagram
          title="Inside one decode step"
          example={CASES.insideDecode}
          loop={{ from: 2, to: 0, label: 'for each layer' }}
          steps={[
            {
              id: 'qkv',
              label: 'New query, key, value',
              detail: <p>Computed for the newest token only.</p>,
            },
            {
              id: 'attend',
              label: 'Attend to the cache',
              detail: (
                <p>
                  The new query is compared with every stored key, and the stored values are mixed.
                </p>
              ),
            },
            {
              id: 'mlp',
              label: 'Feed-forward',
              detail: (
                <p>
                  The result passes through the layer’s feed-forward network and is added to the
                  stream.
                </p>
              ),
            },
            {
              id: 'pick',
              label: 'Pick a token',
              detail: (
                <p>
                  After the last layer, the scores become probabilities and the sampler chooses.
                </p>
              ),
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'append',
    label: 'Append and stream',
    facts: {
      in: 'A token number',
      out: 'A piece of text for the user',
      risk: 'an emoji is cut in half because its bytes span two tokens',
    },
    detail: (
      <p>
        The token is sent to the user and its key and value join the cache. The loop goes on until
        the model produces a stop token or reaches the length limit.
      </p>
    ),
  },
  {
    id: 'free',
    label: 'Free the cache',
    facts: {
      in: 'A finished request',
      out: 'Room for the next one',
      risk: 'the user closed the page but the server keeps writing',
    },
    detail: (
      <p>
        The memory goes to the next request. With prompt caching, the server keeps the start of the
        prompt for a while so that a later request can skip that part of prefill.
      </p>
    ),
    more: (
      <>
        <p>
          Caches of different requests grow at different speeds. Reserving the maximum length for
          each one would waste most of the memory, so servers such as vLLM hand it out in small
          blocks, much as an operating system pages memory.
        </p>
        <p>
          When memory runs out, the server has to pause a request. It either moves that cache to CPU
          memory or drops it and runs prefill again later.
        </p>
      </>
    ),
  },
]
