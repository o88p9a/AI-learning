import type { Passage } from './prompt'

/** A request for the Claude API, which returns citations as data instead of text. */
export function buildRequest(question: string, passages: Passage[]) {
  const sources = passages.map((p) => ({
    type: 'search_result' as const,
    source: `kb://${p.id}`,
    title: p.title,
    content: [{ type: 'text' as const, text: p.text }],
    citations: { enabled: true },
  }))
  return {
    model: 'claude-opus-5-6',
    max_tokens: 1024,
    messages: [
      { role: 'user' as const, content: [...sources, { type: 'text' as const, text: question }] },
    ],
  }
}

// const reply = await new Anthropic().messages.create(buildRequest(question, passages))
// Each text block in reply.content lists the exact passages it cites.
