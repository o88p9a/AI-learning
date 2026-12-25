export interface Claim {
  statement: string
  /** Copied word for word from the source, as the prompt asked. */
  quote: string
  sourceId: string
}

const plain = (text: string) =>
  text.normalize('NFKC').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase()

/**
 * Splits claims by whether their quote really is in the source. This catches invented quotes.
 * It does not prove that the quote supports the statement, so test that separately.
 */
export function verifyQuotes(claims: Claim[], sources: ReadonlyMap<string, string>) {
  const found = ({ quote, sourceId }: Claim) => {
    const source = sources.get(sourceId)
    // Very short quotes match by accident.
    return source !== undefined && plain(quote).length >= 12 && plain(source).includes(plain(quote))
  }
  return { supported: claims.filter(found), rejected: claims.filter((claim) => !found(claim)) }
}
