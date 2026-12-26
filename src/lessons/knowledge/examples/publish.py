from typing import Callable, Protocol


class Index(Protocol):
    version: str

    def search(self, question: str) -> list[str]:
        """Page ids, best first. Returns nothing when no page fits."""


def failures(index: Index, tests: dict[str, set[str]], k: int = 5) -> set[str]:
    """Questions without a right page among the first results.

    `tests` maps a question to the pages that answer it. An empty set means
    that the right reply is "I don't know".
    """
    failed = set()
    for question, expected in tests.items():
        found = set(index.search(question)[:k])
        passed = bool(found & expected) if expected else not found
        if not passed:
            failed.add(question)
    return failed


def publish(live: Index, candidate: Index, tests: dict[str, set[str]],
            switch_to: Callable[[str], None]) -> set[str]:
    """Builds beside the live version and switches only if nothing got worse.

    Returns the questions that broke. An empty set means it was published.
    """
    broken = failures(candidate, tests) - failures(live, tests)
    if not broken:
        switch_to(candidate.version)
    return broken
