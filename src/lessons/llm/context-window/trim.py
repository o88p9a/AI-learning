from typing import Callable

Message = dict[str, str]


def trim(messages: list[Message], budget: int, count: Callable[[Message], int]) -> list[Message]:
    """Keeps the system message and as many recent messages as fit.

    budget: the model's window, minus the room you keep for the reply.
    count: your provider's token counter.
    """
    system = [m for m in messages if m["role"] == "system"]
    rest = [m for m in messages if m["role"] != "system"]
    left = budget - sum(map(count, system))
    if left < 0:
        raise ValueError("The system message alone does not fit")

    kept: list[Message] = []
    for message in reversed(rest):
        left -= count(message)
        if left < 0:
            break
        kept.insert(0, message)
    # A chat has to start with the user, so drop a reply that lost its question.
    while kept and kept[0]["role"] == "assistant":
        kept.pop(0)
    if rest and not kept:
        raise ValueError("The latest message does not fit")
    return [*system, *kept]
