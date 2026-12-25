import numpy as np


# Applied to queries and keys before scoring, never to values.
def rotate(x, positions):
    d = x.shape[-1]
    # Early pairs turn quickly, later pairs slowly.
    speed = 10000.0 ** (-np.arange(0, d, 2) / d)
    angle = positions[:, None] * speed
    even, odd = x[:, 0::2], x[:, 1::2]
    out = np.empty(x.shape)
    out[:, 0::2] = even * np.cos(angle) - odd * np.sin(angle)
    out[:, 1::2] = even * np.sin(angle) + odd * np.cos(angle)
    return out
