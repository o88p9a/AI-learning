export const percent = (share: number): string =>
  share > 0 && share < 0.01 ? '<1%' : `${Math.round(share * 100)}%`

/** Up to two decimals, no trailing zeros, with a real minus sign. */
export const number = (value: number): string => {
  const rounded = Math.round(value * 100) / 100
  return (Object.is(rounded, -0) ? 0 : rounded).toString().replace('-', '−')
}

export function bytes(value: number): string {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB']
  const power = Math.min(Math.floor(Math.log2(value) / 10), units.length - 1)
  const scaled = value / 2 ** (10 * power)
  return `${scaled >= 100 ? Math.round(scaled) : Number(scaled.toFixed(1))} ${units[power]}`
}

/** Past this fill strength, light-on-dark text is more legible than the default ink. */
export const isStrong = (weight: number): boolean => weight > 0.57
