export interface Invoice {
  vendorId: string
  iban: string
  /** Whole cents. Floating point money does not add up. */
  lines: { description: string; cents: number }[]
  taxCents: number
  totalCents: number
}

export interface Deps {
  extract(file: Uint8Array): Promise<Invoice>
  /** The bank account on record. Never trust the one printed on the document. */
  knownIban(vendorId: string): Promise<string | undefined>
  ledger: { has(key: string): Promise<boolean>; add(key: string): Promise<void> }
  /** Must ignore a second call with the same key. */
  post(invoice: Invoice, idempotencyKey: string): Promise<void>
  sendToReview(key: string, invoice: Invoice, problems: string[]): Promise<void>
}

export function findProblems(invoice: Invoice, iban: string | undefined): string[] {
  const problems: string[] = []
  const sum = invoice.lines.reduce((total, line) => total + line.cents, invoice.taxCents)
  if (sum !== invoice.totalCents) {
    problems.push(`Lines and tax add up to ${sum}, but the total says ${invoice.totalCents}`)
  }
  if (iban === undefined) problems.push('Unknown vendor')
  else if (iban !== invoice.iban) problems.push('Bank account differs from the one on record')
  return problems
}

/**
 * Safe to run any number of times for the same file. A queue delivers at least
 * once, so this will run twice sooner or later.
 */
export async function processInvoice(
  file: Uint8Array<ArrayBuffer>,
  deps: Deps,
): Promise<'posted' | 'in review' | 'already done'> {
  const digest = await crypto.subtle.digest('SHA-256', file)
  const key = `invoice:${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')}`
  if (await deps.ledger.has(key)) return 'already done'

  const invoice = await deps.extract(file)
  const problems = findProblems(invoice, await deps.knownIban(invoice.vendorId))
  if (problems.length > 0) {
    await deps.sendToReview(key, invoice, problems)
    return 'in review'
  }

  // A crash between these two lines repeats the post with the same key, which is harmless.
  await deps.post(invoice, key)
  await deps.ledger.add(key)
  return 'posted'
}
