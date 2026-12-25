import type { ReactNode } from 'react'
import type { FlowNode } from '../../components/FlowDiagram'

/** Shorthand for a step whose detail is one paragraph. */
export const step = (id: string, label: string, detail: ReactNode, more?: ReactNode): FlowNode => ({
  id,
  label,
  detail: <p>{detail}</p>,
  more,
})
