import asyncio


async def research(question, plan, worker, combine, max_workers=5):
    """Each worker starts with an empty window and returns only its summary."""
    briefs = (await plan(question))[:max_workers]

    # One failed worker must not throw away what the others found.
    results = await asyncio.gather(*(worker(b) for b in briefs), return_exceptions=True)
    findings = [
        f'No result for "{brief["objective"]}". Say so in the answer.'
        if isinstance(result, Exception)
        else result
        for brief, result in zip(briefs, results)
    ]
    # Many agents read, one agent writes.
    return await combine(question, findings)
