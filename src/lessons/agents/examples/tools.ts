import type { ToolCall } from './loop'

interface Field {
  type: 'string' | 'number'
  description: string
  enum?: string[]
}

export interface Tool {
  name: string
  description: string
  input: Record<string, Field>
  run(input: Record<string, unknown>): Promise<string>
}

/** Every path returns text the model can act on. Nothing throws. */
export async function runTool(tools: readonly Tool[], call: ToolCall) {
  const fail = (text: string) => ({ text, isError: true })

  const tool = tools.find((t) => t.name === call.name)
  if (!tool) {
    return fail(`No tool named "${call.name}". Available: ${tools.map((t) => t.name).join(', ')}.`)
  }

  const input = (call.input ?? {}) as Record<string, unknown>
  for (const [name, field] of Object.entries(tool.input)) {
    const value = input[name]
    if (value === undefined) return fail(`Missing "${name}": ${field.description}`)
    if (typeof value !== field.type) return fail(`"${name}" must be a ${field.type}.`)
    if (field.enum && !field.enum.includes(value as string)) {
      return fail(`"${name}" must be one of: ${field.enum.join(', ')}.`)
    }
  }

  try {
    return { text: await tool.run(input), isError: false }
  } catch (error) {
    return fail(`${tool.name} failed: ${error instanceof Error ? error.message : 'unknown error'}`)
  }
}
