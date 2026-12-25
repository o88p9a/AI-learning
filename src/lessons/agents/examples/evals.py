import asyncio


async def evaluate(task, agent, trials):
    async def trial():
        world = task["setup"]()  # A fresh world, so runs cannot affect each other.
        try:
            await agent(task["prompt"], world)
        except Exception:
            return False
        # Look at the world afterwards, not at what the agent claims.
        return task["grade"](world)

    passes = await asyncio.gather(*(trial() for _ in range(trials)))
    return sum(passes) / trials


def pass_at_k(rate, k):
    """At least one of k tries works. Fits a tool whose output a person checks."""
    return 1 - (1 - rate) ** k


def pass_hat_k(rate, k):
    """All k tries work. Fits an agent that acts for customers on its own."""
    return rate**k
