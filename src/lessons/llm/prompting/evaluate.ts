export interface Case {
  name: string
  input: string
  /** Checks what matters, not the exact wording. */
  check: (output: string) => boolean
}

type Prompt = (input: string) => Promise<string>

/** Runs every case several times, because one lucky run proves nothing. */
export async function evaluate(prompt: Prompt, cases: Case[], runs = 5) {
  return Promise.all(
    cases.map(async ({ name, input, check }) => {
      const results = await Promise.all(
        Array.from({ length: runs }, async () => check(await prompt(input))),
      )
      return { name, passRate: results.filter(Boolean).length / runs }
    }),
  )
}
