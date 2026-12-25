import numpy as np
from softmax import softmax


class CachedHead:
    def __init__(self, wq, wk, wv):
        self.wq, self.wk, self.wv = wq, wk, wv
        self.keys, self.values = [], []

    def step(self, x):
        """Processes one new token against everything stored so far."""
        self.keys.append(x @ self.wk)
        self.values.append(x @ self.wv)
        k, v = np.stack(self.keys), np.stack(self.values)
        # No mask needed: later tokens do not exist yet.
        scores = k @ (x @ self.wq) / np.sqrt(k.shape[-1])
        return softmax(scores) @ v
