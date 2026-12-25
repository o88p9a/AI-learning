export interface ToolCall {
  id: string
  name: string
  input: unknown
}

export type Message =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; calls: ToolCall[] }
  | { role: 'tool'; callId: string; text: string; isError: boolean }

export type Model = (messages: readonly Message[]) => Promise<{ text: string; calls: ToolCall[] }>
export type RunTool = (call: ToolCall) => Promise<{ text: string; isError: boolean }>

export async function runAgent(task: string, model: Model, runTool: RunTool, maxTurns = 20) {
  const messages: Message[] = [{ role: 'user', text: task }]

  for (let turn = 1; turn <= maxTurns; turn++) {
    // The model has no memory of earlier turns, so it gets all of them again.
    const reply = await model(messages)
    messages.push({ role: 'assistant', ...reply })

    // No tool requested: the model considers the task finished.
    if (reply.calls.length === 0) return { status: 'done' as const, messages }

    const results = await Promise.all(
      reply.calls.map(async (call) => ({
        role: 'tool' as const,
        callId: call.id,
        ...(await runTool(call)),
      })),
    )
    messages.push(...results)
  }
  return { status: 'out of turns' as const, messages }
}
