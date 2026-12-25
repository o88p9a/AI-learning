export interface ToolCall {
  id: string
  name: string
  input: unknown
}

export type AgentEvent =
  | { type: 'task'; text: string }
  | { type: 'model'; text: string; call?: ToolCall }
  | { type: 'started'; callId: string }
  | { type: 'result'; callId: string; output: string }
  | { type: 'summary'; text: string }

export interface AgentDeps {
  log: { read(runId: string): Promise<AgentEvent[]>; append(runId: string, event: AgentEvent): Promise<void> }
  model(context: AgentEvent[]): Promise<{ text: string; call?: ToolCall }>
  runTool(call: ToolCall): Promise<string>
  summarise(context: AgentEvent[]): Promise<string>
  countTokens(context: AgentEvent[]): number
}

/** What the model sees: the task, the latest summary, and everything after it. */
export function buildContext(events: AgentEvent[]): AgentEvent[] {
  const summary = events.findLastIndex((event) => event.type === 'summary')
  const visible = summary === -1 ? events : [events[0]!, ...events.slice(summary)]
  return visible.filter((event) => event.type !== 'started')
}

/**
 * Runs, or resumes, an agent. All state is in the log, so any worker can pick
 * the run up after a crash by calling this again. The caller holds a lock on
 * the run, so two workers never drive it at once.
 */
export async function runAgent(
  runId: string,
  deps: AgentDeps,
  limits = { steps: 200, compactAt: 100_000 },
): Promise<string> {
  const events = await deps.log.read(runId)
  const record = async (event: AgentEvent) => {
    await deps.log.append(runId, event)
    events.push(event)
  }

  while (events.filter((event) => event.type === 'model').length < limits.steps) {
    const last = events.findLast((event) => event.type === 'model')
    const call = last?.call
    const has = (type: 'started' | 'result') =>
      events.some((event) => event.type === type && event.callId === call?.id)

    if (last && !call) return last.text

    if (call && !has('result')) {
      if (has('started')) {
        // The worker died mid-call. The command may or may not have run, so don't
        // run it again blindly. Say what happened and let the model check.
        await record({ type: 'result', callId: call.id, output: 'Interrupted. It may have run. Check before retrying.' })
        continue
      }
      await record({ type: 'started', callId: call.id })
      const output = await deps.runTool(call).catch((error: unknown) => `Failed: ${String(error)}`)
      await record({ type: 'result', callId: call.id, output })
      continue
    }

    if (deps.countTokens(buildContext(events)) > limits.compactAt) {
      await record({ type: 'summary', text: await deps.summarise(buildContext(events)) })
    }
    await record({ type: 'model', ...(await deps.model(buildContext(events))) })
  }
  throw new Error(`Run ${runId} used all ${limits.steps} steps`)
}
