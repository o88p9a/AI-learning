interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface Options {
  /** The model's window, minus the room you keep for the reply. */
  budget: number
  /** Use your provider's token counter. */
  count: (message: Message) => number
}

/** Keeps the system message and as many recent messages as fit. */
export function trim(messages: Message[], { budget, count }: Options): Message[] {
  const system = messages.filter((m) => m.role === 'system')
  const rest = messages.filter((m) => m.role !== 'system')
  let left = budget - system.reduce((sum, m) => sum + count(m), 0)
  if (left < 0) throw new Error('The system message alone does not fit')

  const kept: Message[] = []
  for (const message of rest.toReversed()) {
    left -= count(message)
    if (left < 0) break
    kept.unshift(message)
  }
  // A chat has to start with the user, so drop a reply that lost its question.
  while (kept[0]?.role === 'assistant') kept.shift()
  if (kept.length === 0 && rest.length > 0) throw new Error('The latest message does not fit')
  return [...system, ...kept]
}
