import { useMemo, useState } from 'react'
import { attend } from '../../lib/attention'
import { embed, HEADS, sentence, type Ending, type HeadId } from './toyModel'

/** The one selection every figure in the lesson reads from. */
export function useAttention() {
  const [ending, setEnding] = useState<Ending>('overloaded')
  const [head, setHead] = useState<HeadId>('describes')
  const [focus, setFocusIndex] = useState(8)
  const [source, setSource] = useState(1)

  const tokens = useMemo(() => sentence(ending), [ending])
  const embeddings = useMemo(() => tokens.map(embed), [tokens])
  const result = useMemo(() => attend(embeddings, HEADS[head].weights), [embeddings, head])

  /** Selecting a token compares it with whatever it attends to most. */
  const setFocus = (index: number) => {
    const row = result.weights[index] ?? []
    setFocusIndex(index)
    setSource(row.indexOf(Math.max(...row)))
  }

  return { ending, setEnding, head, setHead, focus, setFocus, source, setSource, tokens, embeddings, result }
}

export type AttentionState = ReturnType<typeof useAttention>
