import type { ReactNode } from 'react'
import type { StepId } from './engine/build'
import type { Outcome } from './engine/build'

export interface BuildStep {
  id: StepId
  name: string
  short: string
  why: string
  /** Where the lessons explain it. */
  lesson: string
  section: string
  link: string
}

export const STEPS: readonly BuildStep[] = [
  {
    id: 'clean',
    name: 'Remove menus and banners',
    short: 'Keep only the text of each page.',
    why: 'The website’s menu says “Cancel my plan”, so the pricing page looks like the best answer to a question about cancelling. A menu is on every page and answers nothing.',
    lesson: 'kb-content',
    section: 'remove',
    link: 'What to take out, and what to leave out',
  },
  {
    id: 'filter',
    name: 'Leave out drafts and chatter',
    short: 'Only published pages get in.',
    why: 'An idea for next year and a guess in a chat both say what the reader hopes to hear. Search cannot tell a plan from a fact, so decide before the text gets in.',
    lesson: 'kb-content',
    section: 'remove',
    link: 'What to take out, and what to leave out',
  },
  {
    id: 'current',
    name: 'Keep one current version',
    short: 'Retire old pages and copies.',
    why: 'The rule from 2023 repeats the words of the question more often than the new one, so it ranks higher. Age is invisible to search unless you use it.',
    lesson: 'kb-content',
    section: 'conflicts',
    link: 'How to settle contradictions',
  },
  {
    id: 'context',
    name: 'Put the title in front',
    short: 'Each passage says what it is about.',
    why: '“It is 2 GB on the Team plan” never mentions uploads or sizes. The title does, so store it with the text.',
    lesson: 'kb-content',
    section: 'write',
    link: 'How to write pages that can be found',
  },
  {
    id: 'words',
    name: 'Add the words people use',
    short: '“Money back” leads to “refund”.',
    why: 'Customers do not know your terms. Collect theirs from search logs and tickets, and store them with the page. Search by meaning finds many of these on its own, but not your product names and abbreviations.',
    lesson: 'kb-content',
    section: 'metadata',
    link: 'Which details to store',
  },
  {
    id: 'access',
    name: 'Apply permissions',
    short: 'Customers see only public pages.',
    why: 'A note for support staff matches the question better than the public page. Once it reaches the model, a customer can read it.',
    lesson: 'kb-sources',
    section: 'permissions',
    link: 'How permissions travel with the text',
  },
  {
    id: 'gaps',
    name: 'Write the missing page',
    short: 'Support answered it 40 times, but never on a page.',
    why: 'No setting helps here, because the answer does not exist in any document. Someone has to write it down.',
    lesson: 'kb-upkeep',
    section: 'gaps',
    link: 'How to find and fill gaps',
  },
]

export const OUTCOMES: Record<Outcome, { name: string; good: boolean; text: ReactNode }> = {
  right: { name: 'Right', good: true, text: 'The page with the answer comes first.' },
  outdated: {
    name: 'Out of date',
    good: false,
    text: 'The page used to be right. Nothing in the answer would show that it is old.',
  },
  unofficial: {
    name: 'Not official',
    good: false,
    text: 'The text is a draft or a chat message. The assistant would repeat it as a fact.',
  },
  leaked: {
    name: 'Leaked',
    good: false,
    text: 'The page is meant for support staff, and this reader is a customer.',
  },
  wrong: {
    name: 'Wrong page',
    good: false,
    text: 'The page shares words with the question but does not answer it.',
  },
  nothing: { name: 'Nothing found', good: false, text: 'No page shares a word with the question.' },
}
