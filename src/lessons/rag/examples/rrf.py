from collections import defaultdict


def fuse(rankings, k=60):
    """Reciprocal rank fusion: only positions count, so scores need no common scale."""
    scores = defaultdict(float)
    for ranking in rankings:
        for position, doc_id in enumerate(ranking, start=1):
            scores[doc_id] += 1 / (k + position)
    return sorted(scores.items(), key=lambda item: -item[1])


fuse([
    ["limits", "refund"],  # keyword search
    ["export", "limits"],  # vector search
])  # limits wins: 1/61 + 1/62
