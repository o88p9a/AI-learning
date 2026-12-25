import type { FlowNode } from '../../components/FlowDiagram'

export const REQUEST_STEPS: readonly FlowNode[] = [
  {
    id: 'tokenize',
    label: 'Split into tokens',
    detail: <p>The prompt becomes a list of token ids. This runs on the CPU and is almost free.</p>,
  },
  {
    id: 'prefill',
    label: 'Prefill',
    detail: (
      <p>
        All prompt tokens go through the model together. This fills the KV cache and gives the first
        output token, so it sets the time to first token.
      </p>
    ),
  },
  {
    id: 'decode',
    label: 'Decode one token',
    detail: (
      <p>
        The newest token goes through the model and reads the whole cache. Memory speed, not
        arithmetic, is usually the limit here.
      </p>
    ),
  },
  {
    id: 'append',
    label: 'Append and stream',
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
    detail: (
      <p>
        The memory goes to the next request. With prompt caching, the server keeps the start of the
        prompt for a while so that a later request can skip that part of prefill.
      </p>
    ),
  },
]
