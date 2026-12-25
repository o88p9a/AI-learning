import type { Message, Model, RunTool, ToolCall } from './loop'
import type { Decision } from './policy'

export interface Harness {
  model: Model
  runTool: RunTool
  decide(call: ToolCall): Decision
  askPerson(call: ToolCall): Promise<boolean>
  /** Clears or summarises when the window fills up. */
  fitContext(messages: Message[]): Promise<Message[]>
  /** Tests, a linter, a schema: whatever can prove the work wrong. */
  check(): Promise<{ ok: boolean; report: string }>
  /** Written every turn, so a crashed run can resume. */
  save(messages: readonly Message[]): Promise<void>
  maxTurns: number
}

export async function run(h: Harness, history: Message[]) {
  let messages = history
  const act = async (call: ToolCall) => {
    const decision = h.decide(call)
    const allowed = decision === 'allow' || (decision === 'ask' && (await h.askPerson(call)))
    if (!allowed) return { text: 'Not permitted. Find another way.', isError: true }
    return h.runTool(call)
  }

  for (let turn = 1; turn <= h.maxTurns; turn++) {
    messages = await h.fitContext(messages)
    const reply = await h.model(messages)
    messages.push({ role: 'assistant', ...reply })

    if (reply.calls.length === 0) {
      // The model says it is done. The check decides whether that is true.
      const { ok, report } = await h.check()
      if (ok) return { status: 'done' as const, messages }
      messages.push({ role: 'user', text: `The check failed:\n${report}` })
    }
    for (const call of reply.calls) {
      messages.push({ role: 'tool', callId: call.id, ...(await act(call)) })
    }
    await h.save(messages)
  }
  return { status: 'out of turns' as const, messages }
}
