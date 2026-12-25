import numpy as np


def distribution(
    logits: np.ndarray, temperature: float, top_k: int | None = None, top_p: float | None = None
) -> np.ndarray:
    """Turns raw scores (logits) into the probabilities a token is drawn from."""
    if temperature == 0:
        return np.eye(len(logits))[np.argmax(logits)]
    exps = np.exp((logits - logits.max()) / temperature)
    p = exps / exps.sum()

    ranked = np.argsort(-p)[:top_k]
    if top_p is not None:
        # The smallest set of tokens that together reach top_p.
        keep = int(np.searchsorted(np.cumsum(p[ranked]), top_p)) + 1
        ranked = ranked[:keep]
    kept = np.zeros_like(p)
    kept[ranked] = p[ranked]
    return kept / kept.sum()


def draw(p: np.ndarray, rng: np.random.Generator) -> int:
    return int(rng.choice(len(p), p=p))
