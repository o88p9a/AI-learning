import { EXERCISE_LIST } from '../../exercises/summaries'
import { QUESTION_LIST, topicOf } from '../../interview/list'
import { PATH } from '../../lessons/path'
import { findLesson, QUIZ_SECTION } from '../../lessons/registry'
import { PAGES } from '../../pages/pages'
import { TREND_LIST } from '../../trends/summaries'
import { TERMS } from './searchTerms'

export interface SearchEntry {
  href: string
  title: string
  /** Where it is: the lesson of a section, the stage of a lesson. */
  place: string
  /** More words to match, which are not shown. */
  more?: string
  /** Technical names for what it explains, not shown either. */
  terms?: string
  /** Lessons and pages come before sections that match as well. */
  whole: boolean
}

const PLACES: readonly SearchEntry[] = [
  ...PATH.flatMap((stage) =>
    stage.lessons.flatMap(({ id }) => {
      const lesson = findLesson(id)
      if (!lesson) return []
      return [
        { href: `#/${id}`, title: lesson.title, place: stage.title, more: lesson.summary, whole: true },
        ...lesson.sections
          .filter((section) => section !== QUIZ_SECTION)
          .map((section) => ({
            href: `#/${id}/${section.id}`,
            title: section.title,
            place: lesson.title,
            whole: false,
          })),
      ]
    }),
  ),
  ...EXERCISE_LIST.map(({ id, title, level, summary }) => ({
    href: `#/design/${id}`,
    title,
    place: `Design exercise, ${level.toLowerCase()}`,
    more: summary,
    whole: true,
  })),
  ...QUESTION_LIST.map((question) => ({
    href: `#/interview/${question.id}`,
    title: question.question,
    place: `Interview question, ${question.level.toLowerCase()}`,
    more: topicOf(question).title,
    whole: false,
  })),
  ...TREND_LIST.map(({ id, title }) => ({
    href: `#/trends/${id}`,
    title,
    place: 'Where AI is going',
    whole: false,
  })),
  ...PAGES.map(({ id, title, summary }) => ({
    href: `#/${id}`,
    title,
    place: 'Page',
    more: summary,
    whole: true,
  })),
]

export const INDEX: readonly SearchEntry[] = PLACES.map((entry) => {
  const terms = TERMS[entry.href.slice(2)]
  return terms === undefined ? entry : { ...entry, terms }
})

/** Lower case, without accents, and with hyphens and punctuation as spaces. */
const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

/** Every word of the query has to match. Matches in the title count most. */
export function search(query: string, entries: readonly SearchEntry[] = INDEX): SearchEntry[] {
  const terms = plain(query).split(' ').filter(Boolean)
  if (terms.length === 0) return []
  const starts = (text: string, term: string) => ` ${text}`.includes(` ${term}`)

  return entries
    .flatMap((entry) => {
      const title = plain(entry.title)
      const rest = plain(`${entry.place} ${entry.more ?? ''}`)
      const names = plain(entry.terms ?? '')
      let score = entry.whole ? 1 : 0
      for (const term of terms) {
        if (title.split(' ').includes(term)) score += 6
        else if (starts(title, term)) score += 4
        else if (starts(names, term)) score += 3
        else if (starts(rest, term)) score += 1
        else return []
      }
      if (title.startsWith(terms.join(' '))) score += 2
      return { entry, score }
    })
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry)
}
