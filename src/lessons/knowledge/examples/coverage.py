def connection_order(sources: dict[str, set[str]]) -> list[tuple[str, int]]:
    """Which source to connect next: always the one that answers the most open questions.

    `sources` maps a source to the ids of the test questions it can answer.
    """
    left = dict(sources)
    open_questions = set().union(*sources.values())
    order = []
    while open_questions:
        name = max(left, key=lambda s: len(left[s] & open_questions))
        answered = left.pop(name) & open_questions
        order.append((name, len(answered)))
        open_questions -= answered
    return order
