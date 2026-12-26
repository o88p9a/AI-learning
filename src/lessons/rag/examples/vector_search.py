import numpy as np


def nearest(question, stored, k):
    """Exact search: compare the question with every stored vector."""
    question = question / np.linalg.norm(question)
    stored = stored / np.linalg.norm(stored, axis=1, keepdims=True)
    scores = stored @ question  # cosine similarity, one per row
    best = np.argsort(-scores)[:k]
    return [(int(i), float(scores[i])) for i in best]
