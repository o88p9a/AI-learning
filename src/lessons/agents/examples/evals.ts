export interface Task<World> {
  name: string
  prompt: string
  /** A fresh world for every trial, so runs cannot affect each other. */
  setup(): World
  /** Looks at the world afterwards, not at what the agent claims. */
  grade(world: World): boolean
}

export async function evaluate<World>(
  task: Task<World>,
  agent: (prompt: string, world: World) => Promise<void>,
  trials: number,
) {
  const passes = await Promise.all(
    Array.from({ length: trials }, async () => {
      const world = task.setup()
      try {
        await agent(task.prompt, world)
      } catch {
        return false
      }
      return task.grade(world)
    }),
  )
  return passes.filter(Boolean).length / trials
}

/** pass@k: at least one of k tries works. Fits a tool whose output a person checks. */
export const passAtK = (rate: number, k: number) => 1 - (1 - rate) ** k

/** pass^k: all k tries work. Fits an agent that acts for customers on its own. */
export const passHatK = (rate: number, k: number) => rate ** k
