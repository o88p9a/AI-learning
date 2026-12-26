/**
 * Product quantization: cut the vector into pieces and replace each piece with
 * the number of the closest entry in that piece's codebook. With 256 entries
 * per codebook, every piece takes one byte.
 */
export function encode(vector: number[], codebooks: number[][][]): number[] {
  const width = vector.length / codebooks.length
  return codebooks.map((codebook, piece) => {
    const part = vector.slice(piece * width, (piece + 1) * width)
    const errors = codebook.map((entry) =>
      entry.reduce((sum, x, i) => sum + (x - part[i]!) ** 2, 0),
    )
    return errors.indexOf(Math.min(...errors))
  })
}

/** What the index "remembers" of the original vector. */
export const decode = (codes: number[], codebooks: number[][][]) =>
  codes.flatMap((code, piece) => codebooks[piece]![code]!)
