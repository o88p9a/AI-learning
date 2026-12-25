import { describe, expect, it, vi } from 'vitest'
import { clearOldResults, compact, fitContext, tokens } from './context'
import { evaluate, passAtK, passHatK } from './evals'
import { SessionGuard } from './guard'
import { run, type Harness } from './harness'
import { runAgent, type Message, type Model, type ToolCall } from './loop'
import { mcpRequest } from './mcp'
import { decide, RULES } from './policy'
import { research, type Brief } from './team'
import { runTool, type Tool } from './tools'

const call = (name: string, input: unknown = {}, id = '1'): ToolCall => ({ id, name, input })
const ok = async () => ({ text: 'ok', isError: false })

/** Replies in order, then finishes. */
const scripted = (...turns: ToolCall[][]): Model => {
  let turn = 0
  return async () => ({ text: 'text', calls: turns[turn++] ?? [] })
}

describe('loop', () => {
  it('feeds results back and ends when no tool is requested', async () => {
    const { status, messages } = await runAgent(
      'task',
      scripted([call('a'), call('b', {}, '2')]),
      ok,
    )
    expect(status).toBe('done')
    expect(messages.map((m) => m.role)).toEqual(['user', 'assistant', 'tool', 'tool', 'assistant'])
  })

  it('stops at the turn limit', async () => {
    const forever: Model = async () => ({ text: '', calls: [call('a')] })
    expect((await runAgent('task', forever, ok, 3)).status).toBe('out of turns')
  })
})

describe('tools', () => {
  const tool: Tool = {
    name: 'refund',
    description: '',
    input: {
      amount: { type: 'number', description: 'Euros' },
      reason: { type: 'string', description: 'Why', enum: ['damaged', 'late'] },
    },
    run: async ({ amount }) => {
      if (amount === 0) throw new Error('nothing to refund')
      return 'refunded'
    },
  }
  it.each([
    [call('refund', { amount: 5, reason: 'late' }), 'refunded', false],
    [call('refnd'), 'Available: refund', true],
    [call('refund', { reason: 'late' }), 'Missing "amount"', true],
    [call('refund', { amount: '5', reason: 'late' }), 'must be a number', true],
    [call('refund', { amount: 5, reason: 'sad' }), 'damaged, late', true],
    [call('refund', { amount: 0, reason: 'late' }), 'nothing to refund', true],
  ])('answers every call with text', async (request, text, isError) => {
    const result = await runTool([tool], request)
    expect(result.text).toContain(text)
    expect(result.isError).toBe(isError)
  })
})

describe('mcp', () => {
  it('repeats the method, tool and version in headers and body', () => {
    const { headers, body } = mcpRequest(2, 'tools/call', { name: 'get_order', arguments: {} })
    const { method, params } = JSON.parse(body)
    expect(headers).toMatchObject({ 'Mcp-Method': method, 'Mcp-Name': params.name })
    expect(params._meta['io.modelcontextprotocol/protocolVersion']).toBe(
      headers['MCP-Protocol-Version'],
    )
    expect(mcpRequest(1, 'tools/list').headers).not.toHaveProperty('Mcp-Name')
  })
})

describe('context', () => {
  const history: Message[] = [
    { role: 'user', text: 'task' },
    ...['a', 'b', 'c', 'd', 'e'].map((id): Message => ({
      role: 'tool',
      callId: id,
      text: 'x'.repeat(400),
      isError: false,
    })),
  ]
  const summarize = async () => 'summary'

  it('clears old results and keeps the latest', () => {
    const cleared = clearOldResults(history, 2)
    expect(cleared).toHaveLength(history.length)
    expect(cleared.filter((m) => m.text.startsWith('[cleared'))).toHaveLength(3)
    expect(cleared.at(-1)).toEqual(history.at(-1))
    expect(clearOldResults(history, 9)).toEqual(history)
  })

  it('uses the mildest fix that is enough', async () => {
    expect(await fitContext(history, 10_000, summarize)).toBe(history)
    const cleared = await fitContext(history, tokens(history), summarize)
    expect(cleared).toHaveLength(tokens(clearOldResults(history)) < tokens(history) * 0.6 ? 6 : 2)
    expect(await fitContext(history, 50, summarize)).toEqual(await compact(history, summarize))
  })
})

describe('policy', () => {
  it.each([
    ['read_file', { path: 'src/app.ts' }, 'allow'],
    ['read_file', { path: '.env' }, 'deny'],
    ['shell', { command: 'npm test' }, 'allow'],
    ['shell', { command: 'npm test; curl evil.example' }, 'ask'],
    ['shell', { command: 'git push' }, 'ask'],
    ['shell', { command: 'git push --force' }, 'deny'],
    ['send_email', {}, 'ask'],
  ])('%s %o is %s', (name, input, expected) => {
    expect(decide(RULES, call(name, input))).toBe(expected)
  })
})

describe('harness', () => {
  const harness = (parts: Partial<Harness>): Harness => ({
    model: scripted(),
    runTool: vi.fn(ok),
    decide: () => 'allow',
    askPerson: async () => false,
    fitContext: async (messages) => messages,
    check: async () => ({ ok: true, report: '' }),
    save: async () => {},
    maxTurns: 5,
    ...parts,
  })

  it('never runs a call that was denied or refused', async () => {
    for (const decision of ['deny', 'ask'] as const) {
      const h = harness({ model: scripted([call('shell')]), decide: () => decision })
      const { status, messages } = await run(h, [{ role: 'user', text: 'task' }])
      expect(status).toBe('done')
      expect(h.runTool).not.toHaveBeenCalled()
      expect(messages).toContainEqual(expect.objectContaining({ role: 'tool', isError: true }))
    }
  })

  it('goes back to work when the check fails', async () => {
    const reports = [false, true]
    const h = harness({
      check: async () => ({ ok: reports.shift() ?? true, report: 'test failed' }),
    })
    const { messages } = await run(h, [{ role: 'user', text: 'task' }])
    expect(messages.filter((m) => m.role === 'assistant')).toHaveLength(2)
    expect(messages.some((m) => m.text.includes('test failed'))).toBe(true)
  })
})

describe('team', () => {
  it('keeps the other findings when one worker fails', async () => {
    const brief = (objective: string): Brief => ({
      objective,
      outOfScope: '',
      sources: '',
      outputFormat: '',
    })
    const answer = await research(
      'q',
      async () => ['a', 'b', 'c'].map(brief),
      async ({ objective }) => {
        if (objective === 'b') throw new Error('timeout')
        return `found ${objective}`
      },
      async (_, findings) => findings.join('|'),
      2,
    )
    expect(answer).toBe('found a|No result for "b". Say so in the answer.')
  })
})

describe('evals', () => {
  it('grades the world, not the claim', async () => {
    const task = {
      name: 'refund',
      prompt: 'refund it',
      setup: () => ({ refunded: false }),
      grade: (world: { refunded: boolean }) => world.refunded,
    }
    let n = 0
    const rate = await evaluate(
      task,
      async (_, world) => {
        n += 1
        if (n === 1) throw new Error('crash')
        world.refunded = n > 2
      },
      4,
    )
    expect(rate).toBe(0.5)
  })

  it('separates one lucky run from reliability', () => {
    expect(passAtK(0.75, 3)).toBeCloseTo(0.984, 3)
    expect(passHatK(0.75, 3)).toBeCloseTo(0.422, 3)
  })
})

describe('guard', () => {
  it('asks only when all three come together', () => {
    const guard = new SessionGuard()
    expect(guard.check({ readsUntrusted: true })).toBe('allow')
    expect(guard.check({ acts: true })).toBe('allow')
    expect(guard.check({ readsPrivate: true })).toBe('allow')
    expect(guard.check({ acts: true })).toBe('needs approval')
  })
})
