/** The arithmetic behind the figures, independent of React. */

/** Epoch AI: the price of a fixed level of performance falls about 47% per quarter. */
export const QUARTERLY_PRICE_DROP = 0.47

/** Bill relative to today when each task uses `work` times as much model time. */
export const relativeBill = (work: number, quarters: number): number =>
  work * (1 - QUARTERLY_PRICE_DROP) ** quarters

/** Whole quarters until the bill is back at or below today's. */
export const quartersToBreakEven = (work: number): number =>
  Math.max(0, Math.ceil(Math.log(1 / work) / Math.log(1 - QUARTERLY_PRICE_DROP)))

/**
 * Chance that a run of independent steps has no uncaught error. A check catches
 * a share of failed steps, and each caught step gets one retry.
 */
export function runSucceeds(stepSuccess: number, steps: number, caught: number): number {
  const withRetry = stepSuccess + (1 - stepSuccess) * caught * stepSuccess
  return withRetry ** steps
}

export type LayerKind = 'full' | 'window'

/** Earlier tokens, itself included, that a token at `position` (from 0) can read. */
export const visibleTokens = (kind: LayerKind, position: number, window: number): number =>
  kind === 'full' ? position + 1 : Math.min(position + 1, window)

/** Cached keys and values, relative to a model where every layer uses full attention. */
export function cacheShare(layers: readonly LayerKind[], context: number, window: number): number {
  const kept = layers.reduce((sum, kind) => sum + visibleTokens(kind, context - 1, window), 0)
  return kept / (layers.length * context)
}

export interface Stage {
  name: string
  /** Changes per week this stage can handle. */
  capacity: number
}

/** A pipeline ships no faster than its slowest stage. */
export function bottleneck(stages: readonly [Stage, ...Stage[]]): Stage {
  return stages.reduce((slowest, stage) => (stage.capacity < slowest.capacity ? stage : slowest))
}

/** The calendar month a number of months before an ISO date. */
export function monthsBefore(iso: string, months: number): string {
  const date = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() - Math.round(months))
  return date.toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export function duration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`
  const hours = Number((minutes / 60).toFixed(minutes < 600 ? 1 : 0))
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`
}

export const longDate = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

/** Chance of finishing a task of `minutes`. At the horizon it is one half, and it falls as tasks grow. */
export function finishChance(minutes: number, horizon: number): number {
  // Steep enough that 80% success comes at about a fifth of the horizon.
  const steepness = 0.86
  return 1 / (1 + (minutes / horizon) ** steepness)
}

/** Steps after which a run is more likely wrong than right. */
export const halfwayStep = (stepSuccess: number, caught: number): number =>
  Math.ceil(Math.log(0.5) / Math.log(runSucceeds(stepSuccess, 1, caught)))

/** Input tokens of each turn when every turn sends the whole conversation again. */
export const turnInputs = (start: number, added: number, turns: number): number[] =>
  Array.from({ length: turns }, (_, turn) => start + added * turn)

/** Memory for the weights alone, in GB. */
export const weightMemory = (billionParameters: number, bits: number): number =>
  (billionParameters * bits) / 8
