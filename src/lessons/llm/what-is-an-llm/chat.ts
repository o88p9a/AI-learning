type Message = { role: 'system' | 'user' | 'assistant'; content: string }

/** Your provider's SDK goes behind this. It gets the whole conversation every time. */
type Model = (messages: Message[]) => Promise<string>

export class Chat {
  private messages: Message[]

  constructor(private model: Model, instructions: string) {
    this.messages = [{ role: 'system', content: instructions }]
  }

  async send(content: string): Promise<string> {
    const next: Message[] = [...this.messages, { role: 'user', content }]
    // The model keeps nothing between calls, so the history travels with each one.
    const reply = await this.model(next)
    // Saved only after success, so a failed call can be retried.
    this.messages = [...next, { role: 'assistant', content: reply }]
    return reply
  }
}
