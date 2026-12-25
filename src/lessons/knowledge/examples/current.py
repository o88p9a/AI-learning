from dataclasses import dataclass


@dataclass(frozen=True)
class Version:
    id: str
    topic: str  # which rule the page is about, e.g. "refund-policy"
    authority: int  # decided by people: 1 is the official source
    valid_from: str  # ISO dates, so that they sort as text
    valid_until: str | None = None


def current_versions(pages: list[Version], today: str):
    """One page per topic: in force today, then most official, then newest."""
    in_force = [
        p for p in pages
        if p.valid_from <= today and (p.valid_until is None or today < p.valid_until)
    ]
    # Python's sort is stable: newest first, then the most official on top.
    in_force.sort(key=lambda p: p.valid_from, reverse=True)
    in_force.sort(key=lambda p: p.authority)

    best: dict[str, Version] = {}
    for page in in_force:
        best.setdefault(page.topic, page)
    current = list(best.values())
    return current, [p for p in pages if p not in current]
