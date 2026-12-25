export interface Order {
  id: string
  customerId: string
  paidCents: number
  refundedCents: number
  deliveredAt: Date
}

export interface RefundDeps {
  findOrder(id: string): Promise<Order | undefined>
  /** Parks the conversation and resolves to its approval, or null while nobody has decided. */
  findApproval(key: string): Promise<'approved' | 'declined' | null>
  requestApproval(key: string, order: Order, cents: number): Promise<void>
  pay(order: Order, cents: number, idempotencyKey: string): Promise<void>
  now(): Date
}

const AUTO_LIMIT_CENTS = 50_00
const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000

/**
 * The model proposes a refund and this code decides. Nothing the customer types
 * can change these rules, because they never pass through the prompt.
 * The returned text goes back to the model as the tool result.
 */
export async function refund(
  /** `customerId` comes from the signed-in session. The rest is written by the model. */
  session: { customerId: string },
  request: { orderId: string; cents: number },
  deps: RefundDeps,
): Promise<string> {
  const order = await deps.findOrder(request.orderId)
  // Same answer for "missing" and "someone else's", so ids can't be probed.
  if (!order || order.customerId !== session.customerId) return 'No such order.'

  const { cents } = request
  if (!Number.isSafeInteger(cents) || cents <= 0) return 'The amount must be whole cents above zero.'
  if (cents > order.paidCents - order.refundedCents) return 'That is more than was paid.'
  if (deps.now().getTime() - order.deliveredAt.getTime() > RETURN_WINDOW_MS) {
    return 'The 30 day return window has closed.'
  }

  // Built from the facts, not from a random id, so a retried step gets the same key.
  const key = `refund:${order.id}:${order.refundedCents}:${cents}`

  if (cents > AUTO_LIMIT_CENTS) {
    const approval = await deps.findApproval(key)
    if (approval === null) {
      await deps.requestApproval(key, order, cents)
      return 'Waiting for a person to approve this. Tell the customer.'
    }
    if (approval === 'declined') return 'A person declined this refund.'
  }

  await deps.pay(order, cents, key)
  return 'Refunded.'
}
