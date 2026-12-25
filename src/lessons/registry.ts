import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import { PATH_LESSONS, type PathLesson } from './path'

export interface SectionMeta {
  /** Unique within the lesson. Used in the address and in saved progress, so keep it stable. */
  id: string
  title: string
}

/** The default export of a lesson's meta.ts. */
export interface LessonMeta {
  /** In reading order. The quiz is added at the end, so leave it out. */
  sections: readonly SectionMeta[]
}

export interface Lesson extends PathLesson {
  sections: readonly SectionMeta[]
  Component: LazyExoticComponent<ComponentType>
}

export const QUIZ_SECTION: SectionMeta = { id: 'quiz', title: 'Quiz' }

// Adding a folder is enough to publish a lesson. The small meta files load with the app;
// each lesson's own code loads when it is opened.
const metas = import.meta.glob<LessonMeta>('./**/meta.ts', { eager: true, import: 'default' })
const components = import.meta.glob<ComponentType>('./**/Lesson.tsx', { import: 'default' })

/** Lessons can be grouped in subfolders. The innermost folder is the id. */
const folder = (file: string): string => file.split('/').at(-2) ?? ''
const byFolder = <T>(files: Record<string, T>): Map<string, T> =>
  new Map(Object.entries(files).map(([file, value]) => [folder(file), value]))

const metaById = byFolder(metas)
const componentById = byFolder(components)

const lessons = new Map<string, Lesson>()
for (const entry of PATH_LESSONS) {
  const meta = metaById.get(entry.id)
  const load = componentById.get(entry.id)
  if (meta && load) {
    lessons.set(entry.id, {
      ...entry,
      sections: [...meta.sections, QUIZ_SECTION],
      Component: lazy(async () => ({ default: await load() })),
    })
  }
}

/** Every lesson that can be opened, in learning order. */
export const LESSONS: readonly Lesson[] = [...lessons.values()]

export const findLesson = (id: string | undefined): Lesson | undefined =>
  id === undefined ? undefined : lessons.get(id)

/** Folder names, for checking that no lesson was left out of the path. */
export const LESSON_FOLDERS = Object.keys(components).map(folder)
