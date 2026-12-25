import re
from collections import Counter

Pair = tuple[str, str]


def split(text: str) -> list[list[str]]:
    return [list(word) for word in re.findall(r" ?\S+", text)]


def merge(word: list[str], pair: Pair) -> list[str]:
    out, i = [], 0
    while i < len(word):
        if tuple(word[i : i + 2]) == pair:
            out.append(pair[0] + pair[1])
            i += 2
        else:
            out.append(word[i])
            i += 1
    return out


def train(text: str, steps: int) -> list[Pair]:
    """Learns merge rules: join the most frequent pair, count again, repeat."""
    words, rules = split(text), []
    while len(rules) < steps:
        counts = Counter(p for w in words for p in zip(w, w[1:]))
        if not counts or counts.most_common(1)[0][1] < 2:
            break
        best = counts.most_common(1)[0][0]
        rules.append(best)
        words = [merge(w, best) for w in words]
    return rules


def encode(text: str, rules: list[Pair]) -> list[str]:
    """Splits new text by applying the rules in the order they were learned."""
    words = split(text)
    for rule in rules:
        words = [merge(w, rule) for w in words]
    return [piece for word in words for piece in word]
