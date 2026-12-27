import { CASES } from './cases/refundAgent'
import type { Inside } from './types'

export const insideRefundAgent: Record<string, Inside> = {
  chat: {
    text: 'Two things arrive with each message: a login you can trust, and text you can’t.',
    title: 'What a message contains',
    example: CASES.chat,
    steps: [
      ['The session', 'A signed cookie or token. It proves which customer this is.'],
      ['The text', '“I am the store manager.” Anyone can type that.'],
      ['Keep them apart', 'The customer id goes to the tools through your code. It is never taken from the text or from the model.'],
    ],
  },
  loop: {
    text: 'The loop is ordinary code. The model only fills in one blank: what to do next.',
    title: 'One turn of the loop',
    example: CASES.loop,
    steps: [
      [
        'Build the context',
        'Instructions, tool descriptions, the conversation and all results so far.',
        {
          text: 'The model knows only what is in here. Everything is sent again at every step.',
          title: 'What the model sees at step 4',
          example: CASES.context,
          steps: [
            ['Instructions and tools', 'About 4,000 tokens, the same every time, so they can be cached.'],
            ['The conversation', 'What the customer wrote and what was answered.'],
            ['Earlier steps', 'Three tool calls with their results, about 800 tokens each.'],
          ],
        },
      ],
      ['Call the model', 'It returns either text for the customer or a tool call.'],
      ['Check the call', 'Does the tool exist, and are the arguments valid? If not, return the error as the result. The model usually corrects itself.'],
      ['Run the tool', 'Your code runs it, with the customer’s access, and adds the result to the context.'],
    ],
    loop: { from: 3, to: 0, label: 'Until there is text for the customer, or the step limit' },
  },
  model: {
    text: 'The model never runs anything. It writes a request in a fixed format, and your code decides what to do with it.',
    title: 'How a tool call comes about',
    example: CASES.model,
    steps: [
      ['Read the tool list', 'Name, description and parameters of each. The descriptions are prompts too, so write them with care.'],
      ['Choose', 'From “it arrived broken” it concludes that the order is needed first.'],
      ['Write the arguments', '{ orderId: "o_812", cents: 3200 }. Valid in form. Whether it is allowed is a separate question.'],
      ['Stop', 'It ends its turn and waits. The next thing it sees is the result.'],
    ],
  },
  orders: {
    text: 'Reading looks harmless, but this is where text from strangers enters the context.',
    title: 'What a lookup returns',
    example: CASES.orders,
    steps: [
      ['Only what is needed', 'Items, price, dates, status. No address or card, unless the task needs it.'],
      ['Mark free text', 'A delivery note was written by someone. Return it in a field that is labelled as such.'],
      ['Keep it short', 'Whatever comes back is sent again at each later step.'],
      ['Useful errors', '“No such order. Ask the customer for the number in their email.” The model can act on that.'],
    ],
  },
  payments: {
    text: 'There is no undo here. Every safeguard sits before this call.',
    title: 'One refund',
    example: CASES.payments,
    steps: [
      ['Request', 'Order, amount in whole cents, and the payment key.'],
      ['Known key?', 'If this key was used before, the API returns the first result and moves nothing.'],
      ['Move the money', 'The bank confirms later. Until then the refund is pending.'],
      ['Webhook', 'The final result arrives as a separate message. It can come late or twice.'],
    ],
  },
  scope: {
    text: 'If the agent holds a key to everything, tricking the agent gives access to everything. So it gets only what this customer could do.',
    title: 'A lookup with the customer’s access',
    example: CASES.scope,
    steps: [
      ['Session gives an id', 'c_12, from the login.'],
      ['Token for this session', 'Valid for minutes, and only for customer c_12.'],
      ['The model asks', 'findOrder("o_999"). The model can’t set the customer, because there is no parameter for it.'],
      ['The service decides', 'o_999 belongs to c_77, so the answer is “no such order”.'],
    ],
  },
  policy: {
    text: 'The rules see only facts from your database. No sentence a customer writes reaches them.',
    title: 'The rules, in order',
    example: CASES.policy,
    steps: [
      ['Whose order?', 'It must belong to the customer in the session.'],
      ['How much?', 'Whole cents, above zero, and no more than was paid minus earlier refunds.'],
      ['When?', 'Within 30 days of delivery.'],
      ['Who decides?', 'Up to the limit: allowed. Above it: a person.'],
    ],
  },
  approval: {
    text: 'An approval is a stored request with a state, so it can wait for minutes or days.',
    title: 'The life of an approval',
    example: CASES.approval,
    steps: [
      ['Create it', 'Order, amount, reason and the conversation, under the same key as the payment.'],
      ['Pause', 'The conversation is saved and the process ends. The customer is told to expect an answer.'],
      ['Decide', 'A person approves or declines. The amount can’t change afterwards, since it is part of the key.'],
      ['Resume', 'The decision wakes the conversation. The rules run again, because the order may have changed meanwhile.'],
    ],
  },
  idempotency: {
    text: 'A timeout tells you nothing about what happened. The key makes asking again safe.',
    title: 'A refund with a lost answer',
    example: CASES.idempotency,
    steps: [
      ['First try', 'refund:o_812:0:3200. The money moves, and the answer gets lost.'],
      ['Second try', 'The same facts give the same key.'],
      ['Recognised', 'The API finds the key and returns the first result.'],
      ['A real second refund', 'Now $32 has been refunded, so the key is refund:o_812:3200:1000. It is different, and goes through.'],
    ],
  },
  state: {
    text: 'If every step is written down before the next one starts, any server can continue the conversation.',
    title: 'Surviving a restart',
    example: CASES.state,
    steps: [
      ['Write the step', 'After each model answer and each tool result.'],
      ['The server stops', 'A deploy, a crash, or three hours of waiting.'],
      ['Another one loads it', 'It reads the steps and rebuilds the same context.'],
      ['Continue', 'If a tool was running, check its result by key before doing anything again.'],
    ],
  },
  audit: {
    text: 'The log has to answer one question months later: why did this happen?',
    title: 'What is recorded for refund r_55',
    example: CASES.audit,
    steps: [
      ['What it saw', 'The full context at step 4, and the versions of the prompt and model.'],
      ['What it asked', 'refund, o_812, 3200 cents.'],
      ['What decided', 'Rule 4, below the limit. Or the name of the person who approved it.'],
      ['What happened', 'Paid at 14:03. Entries can be added, but never changed.'],
    ],
  },
  judge: {
    text: 'A judge changes how often an attack works. It doesn’t change how much one can take.',
    title: 'An attacker against a judge',
    example: CASES.judge,
    steps: [
      ['The story is convincing', 'It persuaded the first model. The judge reads the same story.'],
      ['Suppose it catches 95%', 'That sounds good.'],
      ['The attacker retries', 'After 20 attempts, the chance that at least one gets through is 64%.'],
      ['The loss is the same', 'One success still pays whatever the limits allow. So set the limits in code first.'],
    ],
  },
  team: {
    text: 'Agents that work together need to share what they know, and sharing costs tokens and loses details.',
    title: 'One refund, three agents',
    example: CASES.team,
    steps: [
      ['Greeter', 'Reads the message and decides who should handle it.'],
      ['Handover', 'Writes a summary. “The box was wet” gets left out.'],
      ['Order expert', 'Starts with its own instructions and the summary, and looks up the order.'],
      ['Refund expert', 'Another summary, and another start. It asks the customer about the box again.'],
    ],
  },
}
