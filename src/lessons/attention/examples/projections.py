import numpy as np


# x has one row per token. The three matrices are learned.
def project(x, wq, wk, wv):
    return x @ wq, x @ wk, x @ wv
