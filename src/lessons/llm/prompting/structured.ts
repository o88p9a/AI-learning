export interface Ticket {
  category: 'billing' | 'bug' | 'other'
  urgent: boolean
}

type Ask = (prompt: string) => Promise<string>

/** Checks the shape at runtime. A schema library such as Zod does the same job. */
export function parseTicket(text: string): Ticket {
  const data: unknown = JSON.parse(text)
  if (typeof data !== 'object' || data === null) throw new Error('Expected an object')
  const { category, urgent } = data as Record<string, unknown>
  if (category !== 'billing' && category !== 'bug' && category !== 'other') {
    throw new Error('"category" must be billing, bug or other')
  }
  if (typeof urgent !== 'boolean') throw new Error('"urgent" must be true or false')
  return { category, urgent }
}

export async function classify(message: string, ask: Ask, attempts = 2): Promise<Ticket> {
  const task = [
    'Classify the customer message.',
    'Reply with JSON only: {"category": "billing" | "bug" | "other", "urgent": boolean}',
    // Encoded, so the message cannot close the tag and pose as instructions.
    `<message>${JSON.stringify(message).replaceAll('<', '\\u003c')}</message>`,
  ].join('\n')

  let prompt = task
  for (let attempt = 1; ; attempt++) {
    const reply = await ask(prompt)
    try {
      return parseTicket(reply)
    } catch (error) {
      if (attempt >= attempts) throw error
      // Telling the model what was wrong works better than asking the same thing again.
      prompt = `${task}\n\nYour last reply was invalid: ${(error as Error).message}`
    }
  }
}
