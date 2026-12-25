import heapq
import numpy as np


def search_layer(query, start, ef, points, links):
    """One layer of HNSW search. Keeps the ef best points seen so far and
    always expands the closest unexplored one."""

    def far(i):
        return float(np.linalg.norm(points[i] - query))

    seen = {start}
    queue = [(far(start), start)]  # closest first
    best = [(-far(start), start)]  # furthest first

    while queue:
        d, current = heapq.heappop(queue)
        # The closest candidate is worse than everything kept: stop.
        if len(best) >= ef and d > -best[0][0]:
            break
        for nxt in links.get(current, []):
            if nxt in seen:
                continue
            seen.add(nxt)
            d = far(nxt)
            if len(best) < ef or d < -best[0][0]:
                heapq.heappush(queue, (d, nxt))
                heapq.heappush(best, (-d, nxt))
                if len(best) > ef:
                    heapq.heappop(best)
    return [i for _, i in sorted((-d, i) for d, i in best)]
