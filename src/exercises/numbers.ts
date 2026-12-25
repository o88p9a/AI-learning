/**
 * Round example numbers for the simulators, in the range hosted models charged
 * in late 2026. They are for practising the arithmetic, not a price list.
 */
export const PRICES = {
  small: { input: 1, output: 5 },
  large: { input: 3, output: 15 },
} as const

export type Tier = keyof typeof PRICES

/** Reading a cached prefix costs a tenth of sending it again; writing it costs a quarter more. */
export const CACHE_READ = 0.1
export const CACHE_WRITE = 1.25

/** Dollars for one call. */
export const callCost = (tier: Tier, input: number, output: number) =>
  (input * PRICES[tier].input + output * PRICES[tier].output) / 1e6

/** Slowest 5% of calls: fixed wait, prompt tokens read per ms, output tokens per second. */
export const SPEED = {
  small: { wait: 500, read: 8, write: 130 },
  large: { wait: 900, read: 8, write: 60 },
} as const

export const dollars = (value: number) =>
  value === 0
    ? '$0'
    : value < 0.02
      ? `$${value.toFixed(4)}`
      : value < 10
        ? `$${value.toFixed(2)}`
        : `$${Math.round(value).toLocaleString('en-US')}`

export const percent = (fraction: number, digits = 0) => `${(fraction * 100).toFixed(digits)}%`

export const duration = (ms: number) =>
  ms < 1000
    ? `${Math.round(ms)} ms`
    : ms < 120_000
      ? `${Number((ms / 1000).toFixed(ms < 10_000 ? 2 : 0))} s`
      : `${Math.round(ms / 60_000)} min`

export const count = (value: number) => Math.round(value).toLocaleString('en-US')
