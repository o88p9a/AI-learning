import numpy as np


def nearest(query: np.ndarray, vectors: np.ndarray, k: int) -> list[tuple[int, float]]:
    """Row numbers of the k vectors closest in direction to the query, best first."""
    query = query / np.linalg.norm(query)
    vectors = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)
    # With every length set to 1, the dot product is the cosine.
    scores = vectors @ query
    best = np.argsort(-scores)[:k]
    return [(int(i), float(scores[i])) for i in best]
