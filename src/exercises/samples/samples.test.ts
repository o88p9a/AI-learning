import { describe, expect, it, vi } from 'vitest'
import { pickReplica } from './pickReplica'
import { processInvoice, type Deps, type Invoice } from './processInvoice'
import { refund, type Order, type RefundDeps } from './refundTool'
import { buildContext, runAgent, type AgentDeps, type AgentEvent } from './runAgent'
import { fuse, searchPassages, type Passage } from './searchPassages'
import { streamWithFallback, type ModelRoute } from './streamWithFallback'

const collect = async (stream: AsyncIterable<string>) => {
  const seen: string[] = []
  for await (const text of stream) seen.push(text)
  return seen
}

describe('streamWithFallback', () => {
  const works: ModelRoute = {
    name: 'backup',
    async *stream() {
      yield 'Hello'
    },
  }

  it('moves on when a route is silent', async () => {
    const silent: ModelRoute = {
      name: 'main',
      async *stream(_prompt, signal) {
        await new Promise((_, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason))
        })
        yield 'never sent'
      },
    }
    expect(await collect(streamWithFallback([silent, works], 'hi', 5))).toEqual(['Hello'])
  })

  it('does not restart an answer the reader has started', async () => {
    const breaks: ModelRoute = {
      name: 'main',
      async *stream() {
        yield 'Your refund'
        throw new Error('connection reset')
      },
    }
    await expect(collect(streamWithFallback([breaks, works], 'hi'))).rejects.toThrow('reset')
  })
})

describe('processInvoice', () => {
  const invoice: Invoice = {
    vendorId: 'v1',
    iban: 'DE1',
    lines: [{ description: 'Paper', cents: 1000 }],
    taxCents: 190,
    totalCents: 1190,
  }
  const setup = (extracted: Invoice) => {
    const done = new Set<string>()
    return {
      extract: async () => extracted,
      knownIban: async () => 'DE1',
      ledger: { has: async (key) => done.has(key), add: async (key) => void done.add(key) },
      post: vi.fn<Deps['post']>(async () => {}),
      sendToReview: vi.fn<Deps['sendToReview']>(async () => {}),
    } satisfies Deps
  }
  const file = new Uint8Array([1, 2, 3])

  it('posts once when the queue delivers twice', async () => {
    const deps = setup(invoice)
    expect(await processInvoice(file, deps)).toBe('posted')
    expect(await processInvoice(file, deps)).toBe('already done')
    expect(deps.post).toHaveBeenCalledOnce()
  })

  it('sends a changed bank account to a person', async () => {
    const deps = setup({ ...invoice, iban: 'XX9' })
    expect(await processInvoice(file, deps)).toBe('in review')
    expect(deps.post).not.toHaveBeenCalled()
  })
})

describe('searchPassages', () => {
  const passage = (id: string): Passage => ({ id, title: id, body: '' })

  it('ranks what both searches found first', () => {
    const fused = fuse([
      [passage('a'), passage('b')],
      [passage('b'), passage('c')],
    ])
    expect(fused.map((p) => p.id)).toEqual(['b', 'a', 'c'])
  })

  it('passes the reader’s groups to both searches', async () => {
    const query = vi.fn(async (_sql: string, _values: unknown[]) => ({ rows: [passage('a')] }))
    await searchPassages({ query }, { text: 'leave policy', embedding: [0.1] }, ['hr'])
    expect(query.mock.calls.map(([, values]) => values[0])).toEqual([['hr'], ['hr']])
  })
})

describe('refund', () => {
  const order: Order = {
    id: 'o1',
    customerId: 'c1',
    paidCents: 90_00,
    refundedCents: 0,
    deliveredAt: new Date('2026-01-01'),
  }
  const setup = (approval: 'approved' | 'declined' | null = null) => ({
    findOrder: async () => order,
    findApproval: async () => approval,
    requestApproval: vi.fn<RefundDeps['requestApproval']>(async () => {}),
    pay: vi.fn<RefundDeps['pay']>(async () => {}),
    now: () => new Date('2026-01-10'),
  })

  it.each([
    ['another customer’s order', 'c2', 10_00],
    ['more than was paid', 'c1', 900_00],
    ['a negative amount', 'c1', -5],
  ])('refuses %s', async (_name, customerId, cents) => {
    const deps = setup('approved')
    await refund({ customerId }, { orderId: 'o1', cents }, deps)
    expect(deps.pay).not.toHaveBeenCalled()
  })

  it('pays small refunds, and waits for a person on large ones', async () => {
    const small = setup()
    await refund({ customerId: 'c1' }, { orderId: 'o1', cents: 20_00 }, small)
    expect(small.pay).toHaveBeenCalledOnce()

    const large = setup()
    await refund({ customerId: 'c1' }, { orderId: 'o1', cents: 80_00 }, large)
    expect(large.pay).not.toHaveBeenCalled()
    expect(large.requestApproval).toHaveBeenCalledOnce()
  })
})

describe('pickReplica', () => {
  const fleet = ['a', 'b', 'c', 'd'].map((id) => ({ id, active: 10 }))
  const conversations = Array.from({ length: 200 }, (_, i) => `conversation-${i}`)

  it('only moves the conversations of a replica that left', () => {
    const after = fleet.filter((replica) => replica.id !== 'b')
    for (const id of conversations) {
      const before = pickReplica(id, fleet).id
      if (before !== 'b') expect(pickReplica(id, after).id).toBe(before)
    }
  })

  it('spreads conversations over every replica and skips a hot one', () => {
    expect(new Set(conversations.map((id) => pickReplica(id, fleet).id)).size).toBe(4)
    const hot = fleet.map((replica) => (replica.id === 'a' ? { id: 'a', active: 90 } : replica))
    expect(conversations.map((id) => pickReplica(id, hot).id)).not.toContain('a')
  })
})

describe('runAgent', () => {
  const setup = (events: AgentEvent[]) => {
    const answers = [{ text: 'Run tests', call: { id: 't1', name: 'bash', input: 'npm test' } }, { text: 'Done' }]
    return {
      log: { read: async () => [...events], append: async (_id, event) => void events.push(event) },
      model: async () => answers.shift() ?? { text: 'Done' },
      runTool: vi.fn<AgentDeps['runTool']>(async () => 'ok'),
      summarise: async () => 'so far',
      countTokens: () => 0,
    } satisfies AgentDeps
  }

  it('runs tools until the model stops asking', async () => {
    const events: AgentEvent[] = [{ type: 'task', text: 'Fix it' }]
    const deps = setup(events)
    expect(await runAgent('r1', deps)).toBe('Done')
    expect(deps.runTool).toHaveBeenCalledOnce()
    // Calling again replays the log and does no work.
    expect(await runAgent('r1', deps)).toBe('Done')
    expect(deps.runTool).toHaveBeenCalledOnce()
  })

  it('does not blindly repeat a call that was cut off', async () => {
    const events: AgentEvent[] = [
      { type: 'task', text: 'Fix it' },
      { type: 'model', text: 'Deploy', call: { id: 't9', name: 'bash', input: 'deploy' } },
      { type: 'started', callId: 't9' },
    ]
    const deps = { ...setup(events), model: async () => ({ text: 'Done' }) }
    await runAgent('r1', deps)
    expect(deps.runTool).not.toHaveBeenCalled()
    expect(events).toContainEqual(expect.objectContaining({ type: 'result', callId: 't9' }))
  })

  it('keeps the task and the latest summary in view', () => {
    const context = buildContext([
      { type: 'task', text: 'Fix it' },
      { type: 'model', text: 'old' },
      { type: 'summary', text: 'so far' },
      { type: 'model', text: 'new' },
    ])
    expect(context.map((event) => event.type)).toEqual(['task', 'summary', 'model'])
  })
})
