import math
import re
from collections import Counter


def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())


class KeywordIndex:
    def __init__(self, passages):
        tokenized = [tokenize(p) for p in passages]
        self.lengths = [len(words) for words in tokenized]
        self.average = sum(self.lengths) / len(passages)
        # For every word: which passages contain it, and how often.
        self.postings = {}
        for i, words in enumerate(tokenized):
            for word, count in Counter(words).items():
                self.postings.setdefault(word, {})[i] = count

    def idf(self, word):
        """Rare words are worth more."""
        containing = len(self.postings.get(word, {}))
        return math.log(1 + (len(self.lengths) - containing + 0.5) / (containing + 0.5))

    def scores(self, query, k1=1.2, b=0.75):
        scores = [0.0] * len(self.lengths)
        for word in set(tokenize(query)):
            # Only passages containing the word are touched.
            for i, count in self.postings.get(word, {}).items():
                length = 1 - b + b * self.lengths[i] / self.average
                scores[i] += self.idf(word) * count * (k1 + 1) / (count + k1 * length)
        return scores
