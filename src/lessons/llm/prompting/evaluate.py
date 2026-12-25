from dataclasses import dataclass
from typing import Callable


@dataclass
class Case:
    name: str
    input: str
    check: Callable[[str], bool]  # Checks what matters, not the exact wording.


def evaluate(prompt: Callable[[str], str], cases: list[Case], runs: int = 5) -> dict[str, float]:
    """Runs every case several times, because one lucky run proves nothing."""
    return {
        case.name: sum(case.check(prompt(case.input)) for _ in range(runs)) / runs
        for case in cases
    }
