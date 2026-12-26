/** Fixed windows of `size` words. Each one repeats the last `overlap` words. */
export function chunkBySize(text: string, size: number, overlap: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const step = Math.max(1, size - overlap)
  const chunks: string[] = []
  for (let start = 0; start < words.length; start += step) {
    chunks.push(words.slice(start, start + size).join(' '))
    if (start + size >= words.length) break
  }
  return chunks
}

/**
 * Recursive splitting: try the largest natural boundary first, and move to a
 * smaller one only for pieces that are still too long.
 */
export function chunkRecursive(
  text: string,
  size: number,
  separators = ['\n\n', '\n', '. ', ' '],
): string[] {
  const count = (s: string) => s.split(/\s+/).filter(Boolean).length
  const [separator, ...smaller] = separators
  if (count(text) <= size || separator === undefined) return [text.trim()].filter(Boolean)

  const chunks: string[] = []
  let current = ''
  const flush = () => {
    if (current.trim()) chunks.push(current.trim())
    current = ''
  }
  // The lookbehind keeps each separator with the piece before it.
  for (const piece of text.split(new RegExp(`(?<=${separator.replace('.', '\\.')})`))) {
    if (count(current + piece) <= size) {
      current += piece
      continue
    }
    flush()
    if (count(piece) <= size) current = piece
    else chunks.push(...chunkRecursive(piece, size, smaller))
  }
  flush()
  return chunks
}
