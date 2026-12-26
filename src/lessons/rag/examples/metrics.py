import math


def recall_at(k, ranking, relevant):
    return len(set(ranking[:k]) & relevant) / len(relevant)


def precision_at(k, ranking, relevant):
    return len(set(ranking[:k]) & relevant) / k


def reciprocal_rank(ranking, relevant):
    """Average this over questions to get MRR."""
    for position, doc_id in enumerate(ranking, start=1):
        if doc_id in relevant:
            return 1 / position
    return 0.0


def ndcg_at(k, ranking, relevant):
    """Hits lower down count less. 1 is a perfect order."""
    gains = [1 / math.log2(i + 2) for i in range(k)]
    actual = sum(g for g, d in zip(gains, ranking) if d in relevant)
    return actual / sum(gains[: min(k, len(relevant))])
