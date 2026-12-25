import { lazy, type ComponentType } from 'react'

/** What follows the page in the address: `#/design/support-chat/build`. */
export interface PageProps {
  section: string | undefined
  step: string | undefined
}

/** A page beside the lessons. Listed on the home page and in the menu. */
export interface SitePage {
  /** The first part of its address: `#/trends`. */
  id: string
  title: string
  summary: string
  Component: ComponentType<PageProps>
}

export const PAGES: readonly SitePage[] = [
  {
    id: 'design',
    title: 'Design AI systems',
    summary:
      'Six exercises from easy to hard. Build each system on a live board, meet its targets for speed, cost and quality, and then break it.',
    Component: lazy(() => import('../exercises/DesignPages')),
  },
  {
    id: 'trends',
    title: 'Where AI is going',
    summary: 'Nine trends that change how these systems are built, with sources and diagrams.',
    Component: lazy(() =>
      import('../trends/TrendsPage').then((module) => ({ default: module.TrendsPage })),
    ),
  },
]
