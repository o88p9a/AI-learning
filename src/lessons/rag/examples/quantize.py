import numpy as np


def encode(vector, codebooks):
    """Product quantization. codebooks has shape (pieces, entries, width).
    With 256 entries per codebook, every piece takes one byte."""
    parts = vector.reshape(len(codebooks), 1, -1)
    return ((codebooks - parts) ** 2).sum(axis=2).argmin(axis=1).astype(np.uint8)


def decode(codes, codebooks):
    """What the index "remembers" of the original vector."""
    return codebooks[np.arange(len(codebooks)), codes].ravel()
