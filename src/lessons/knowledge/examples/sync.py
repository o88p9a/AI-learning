from typing import Protocol


class Source(Protocol):
    name: str

    def changes_since(self, cursor: str | None) -> dict:
        """Returns {"changes": [...], "next": cursor, "more": bool}."""


class Store(Protocol):
    def cursor(self, source: str) -> str | None: ...

    def commit(self, source: str, changes: list[dict], cursor: str) -> None:
        """Saves the changes and the new cursor together, or neither of them."""


def sync_source(source: Source, store: Store) -> dict[str, int]:
    """Reads everything that changed since last time. Safe to run twice."""
    cursor, more = store.cursor(source.name), True
    count = {"saved": 0, "deleted": 0}
    while more:
        page = source.changes_since(cursor)
        store.commit(source.name, page["changes"], page["next"])
        for change in page["changes"]:
            # No document: it was deleted, or is no longer shared with us.
            count["saved" if change.get("document") else "deleted"] += 1
        cursor, more = page["next"], page["more"]
    return count


def find_drift(in_source: dict[str, str], in_store: dict[str, str]) -> dict[str, list[str]]:
    """The safety net: compares full lists, because events and cursors can miss things."""
    return {
        "missing": [i for i in in_source if i not in in_store],
        "outdated": [i for i, v in in_source.items() if in_store.get(i, v) != v],
        "orphaned": [i for i in in_store if i not in in_source],
    }
