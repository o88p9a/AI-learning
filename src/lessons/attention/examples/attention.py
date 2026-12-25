import numpy as np
from softmax import softmax


def attention(q, k, v):
    scores = q @ k.T / np.sqrt(k.shape[-1])
    future = np.triu(np.ones(scores.shape, dtype=bool), k=1)
    scores[future] = -np.inf  # causal mask
    return softmax(scores) @ v
