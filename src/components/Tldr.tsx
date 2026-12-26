import type { ReactNode } from 'react'

/** Opens every concept: the idea in a sentence or two, then a basic example. */
export function Tldr({ children, example }: { children: ReactNode; example: ReactNode }) {
  return (
    <div className="tldr">
      <div>
        <strong>TL;DR</strong>
        <p>{children}</p>
      </div>
      <div className="tldr-example">
        <strong>Example</strong>
        <p>{example}</p>
      </div>
    </div>
  )
}
