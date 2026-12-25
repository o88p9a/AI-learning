import type { Message } from './loop'

/** A rough count. Use your provider's token counter for real limits. */
export const tokens = (messages: readonly Message[]) =>
  Math.ceil(messages.reduce((sum, message) => sum + JSON.stringify(message).length, 0) / 4)

/** Cheapest fix: drop the text of old tool results, but keep the record that they happened. */
export function clearOldResults(messages: readonly Message[], keep = 3): Message[] {
  const results = messages.filter((message) => message.role === 'tool')
  const old = new Set(results.slice(0, Math.max(0, results.length - keep)))
  return messages.map((message) =>
    message.role === 'tool' && old.has(message)
      ? { ...message, text: '[cleared, call the tool again if you need it]' }
      : message,
  )
}

/** Stronger fix: replace the history with a summary and continue from there. */
export async function compact(
  messages: readonly Message[],
  summarize: (messages: readonly Message[]) => Promise<string>,
): Promise<Message[]> {
  const [task] = messages
  if (!task) return []
  const summary = await summarize(messages)
  return [task, { role: 'user', text: `Progress so far:\n${summary}\nContinue from here.` }]
}

export async function fitContext(
  messages: Message[],
  limit: number,
  summarize: (messages: readonly Message[]) => Promise<string>,
): Promise<Message[]> {
  if (tokens(messages) < limit * 0.8) return messages
  const cleared = clearOldResults(messages)
  return tokens(cleared) < limit * 0.6 ? cleared : compact(messages, summarize)
}
