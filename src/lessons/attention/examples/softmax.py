import numpy as np


def softmax(scores, temperature=1.0):
    scaled = scores / temperature
    # Subtracting the maximum avoids overflow and changes nothing else.
    exps = np.exp(scaled - scaled.max(axis=-1, keepdims=True))
    return exps / exps.sum(axis=-1, keepdims=True)


softmax(np.array([2.0, 1.0, 0.0]))  # [0.67, 0.24, 0.09]
