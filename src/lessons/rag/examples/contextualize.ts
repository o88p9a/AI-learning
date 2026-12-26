type Complete = (prompt: string) => Promise<string>

/** Asks a small, cheap model to say where a chunk comes from, then indexes both together. */
export async function contextualize(document: string, chunk: string, complete: Complete) {
  const context = await complete(
    // The document comes first and stays identical, so its tokens can be cached
    // and reused for every chunk of the same document.
    `<document>\n${document}\n</document>\n\n` +
      `Here is one chunk of that document:\n<chunk>\n${chunk}\n</chunk>\n\n` +
      'Write one or two sentences that place this chunk in the document, to help ' +
      'people find it by search. Answer with the sentences only.',
  )
  return `${context.trim()}\n\n${chunk}` // embed this and add it to the keyword index
}
