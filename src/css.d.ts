import 'react'

declare module 'react' {
  interface CSSProperties {
    /** Attention weight from 0 to 1, read by the stylesheet to pick a fill. */
    '--w'?: number
  }
}
