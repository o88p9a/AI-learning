import type { ReactNode } from 'react'

/** Opens every concept: the idea in a sentence or two, then a basic example. */
export function Tldr({ children, example }: { children: ReactNode; example: ReactNode }) {
  return (
    <div className="tldr">
      <p>
        <strong>TL;DR</strong> {children}
      </p>
      <p>
        <strong>Example</strong> {example}
      </p>
    </div>
  )
}
