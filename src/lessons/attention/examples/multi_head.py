import numpy as np
from attention import attention


def multi_head(x, heads, wo):
    outputs = [attention(x @ wq, x @ wk, x @ wv) for wq, wk, wv in heads]
    # Join the heads side by side, then mix them back to model width.
    return np.concatenate(outputs, axis=-1) @ wo
