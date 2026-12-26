import { lazy, type ComponentType } from 'react'

/** What follows the page in the address: `#/design/support-chat/build`. */
export interface PageProps {
  section: string | undefined
  step: string | undefined
}

/** A page beside the lessons. Listed in the header, the course navigation and search. */
export interface SitePage {
  /** The first part of its address: `#/trends`. */
  id: string
  title: string
  /** For the header, where there is little room. */
  short: string
  summary: string
  Component: ComponentType<PageProps>
}

export const PAGES: readonly SitePage[] = [
  {
    id: 'design',
    title: 'Design AI systems',
    short: 'Design exercises',
    summary:
      'Six exercises from easy to hard. Build each system on a live board, meet its targets for speed, cost and quality, and then break it.',
    Component: lazy(() => import('../exercises/DesignPages')),
  },
  {
    id: 'interview',
    title: 'Practise for interviews',
    short: 'Interview practice',
    summary:
      'Sixty open questions with model answers. Answer aloud or in writing, then check what you covered.',
    Component: lazy(() => import('../interview/InterviewPages')),
  },
  {
    id: 'trends',
    title: 'Where AI is going',
    short: 'Trends',
    summary: 'Nine trends that change how these systems are built, with sources and diagrams.',
    Component: lazy(() =>
      import('../trends/TrendsPage').then((module) => ({ default: module.TrendsPage })),
    ),
  },
]
