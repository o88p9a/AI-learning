import 'react'

declare module 'react' {
  interface CSSProperties {
    /** Attention weight from 0 to 1, read by the stylesheet to pick a fill. */
    '--w'?: number
    /** Grid lines in FlowDiagram. */
    '--step'?: number
    '--from'?: number
    '--to'?: number
    /** Colour of a number cell in the embeddings lesson. */
    '--tone'?: string
  }
}
