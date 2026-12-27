/** One step of a real case: a short title, what happens, and optionally what really travels. */
export type CaseStep = readonly [title: string, text: string, code?: string]

/**
 * A diagram told with one concrete case. Every diagram has one, behind its "Real-world example" tab.
 * In a diagram with steps, step 1 of the case is step 1 of the diagram, and so on.
 */
export interface RealCase {
  /** Who does what: "A parcel company answers delivery questions". */
  who: string
  /** What they need and what makes it hard, in a sentence or two. */
  story: string
  steps: readonly CaseStep[]
  /** New labels for boxes and lanes by id, and for frames by label. Keep them as short as the old ones. */
  names?: Readonly<Record<string, string>>
  /** New labels for arrows: by id, or in a sequence diagram by position, counted from 1. */
  arrows?: Readonly<Record<string, string>>
}

/** Keeps the keys of a set of cases, so a wrong name is a type error. */
export const cases = <Key extends string>(set: Readonly<Record<Key, RealCase>>) => set

/** Finds new labels, and stops during development and in tests if one of them belongs to nothing. */
export function labelsFrom(labels: Readonly<Record<string, string>> = {}, ids: readonly string[]) {
  const unknown = import.meta.env.DEV && Object.keys(labels).find((id) => !ids.includes(id))
  if (unknown) throw new Error(`No part of the diagram is called "${unknown}"`)
  return (id: string, label: string) => labels[id] ?? label
}

/**
 * The step of a case that belongs to a step of its diagram. A case that is too short or too long
 * is a mistake in the content, so it stops the page during development and in tests.
 */
export function caseStep(example: RealCase, index: number, count: number): CaseStep {
  const step = example.steps[index]
  if (example.steps.length !== count || !step) {
    const message = `"${example.who}" has ${example.steps.length} steps, its diagram has ${count}`
    if (import.meta.env.DEV || !step) throw new Error(message)
  }
  return step
}
