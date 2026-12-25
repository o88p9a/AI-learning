import re
from itertools import combinations


def shingles(text: str, size: int = 3) -> set[str]:
    """Every run of three words. Texts that share many of them are near copies."""
    words = re.findall(r"\w+", text.lower())
    return {" ".join(words[i : i + size]) for i in range(len(words) - size + 1)}


def similarity(a: str, b: str) -> float:
    """Shared runs divided by all runs: 0 is unrelated, 1 is identical."""
    left, right = shingles(a), shingles(b)
    return len(left & right) / len(left | right) if left | right else 0.0


def near_copies(texts: dict[str, str], threshold: float = 0.5):
    """Pairs that a person or a rule should look at."""
    for (a, text_a), (b, text_b) in combinations(texts.items(), 2):
        score = similarity(text_a, text_b)
        if score >= threshold:
            yield a, b, score
