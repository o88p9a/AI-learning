import { lazy, type ComponentType } from 'react'

/** A page beside the lessons. Listed on the home page and in the menu. */
export interface SitePage {
  /** The first part of its address: `#/trends`. */
  id: string
  title: string
  summary: string
  Component: ComponentType<{ section: string | undefined }>
}

export const PAGES: readonly SitePage[] = [
  {
    id: 'trends',
    title: 'Where AI is going',
    summary: 'Nine trends that change how these systems are built, with sources and diagrams.',
    Component: lazy(() =>
      import('../trends/TrendsPage').then((module) => ({ default: module.TrendsPage })),
    ),
  },
]
