import asyncio

from rrf import fuse


async def answer(question, groups, services):
    # The user's groups go into both searches. Never filter afterwards.
    # If one search fails, the other still gives a usable result.
    results = await asyncio.gather(
        services.keyword_search(question, groups, 100),
        services.vector_search(question, groups, 100),
        return_exceptions=True,
    )
    lists = [r for r in results if not isinstance(r, Exception)]
    if not lists:
        raise RuntimeError("Search is unavailable")

    by_id = {hit["id"]: hit for hits in lists for hit in hits}
    fused = fuse([[hit["id"] for hit in hits] for hits in lists])
    candidates = [by_id[i] for i, _ in fused[:100]]

    ranked = await services.rerank(question, candidates)  # (hit, score), best first
    used = [(hit, score) for hit, score in ranked if score >= 0.3][:10]  # tune this

    services.log(question=question, degraded=len(lists) < 2,
                 used=[(hit["id"], score) for hit, score in used])
    if not used:
        return "I could not find this in the documentation."
    return await services.generate(question, [hit for hit, _ in used])
