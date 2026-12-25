import json


def tokens(messages):
    """A rough count. Use your provider's token counter for real limits."""
    return sum(len(json.dumps(m)) for m in messages) // 4


def clear_old_results(messages, keep=3):
    """Cheapest fix: drop the text of old tool results, but keep the record of them."""
    results = [i for i, m in enumerate(messages) if m["role"] == "tool"]
    old = set(results[:-keep])
    note = "[cleared, call the tool again if you need it]"
    return [{**m, "text": note} if i in old else m for i, m in enumerate(messages)]


async def compact(messages, summarize):
    """Stronger fix: replace the history with a summary and continue from there."""
    summary = await summarize(messages)
    note = f"Progress so far:\n{summary}\nContinue from here."
    return [messages[0], {"role": "user", "text": note}]


async def fit_context(messages, limit, summarize):
    if tokens(messages) < limit * 0.8:
        return messages
    cleared = clear_old_results(messages)
    if tokens(cleared) < limit * 0.6:
        return cleared
    return await compact(messages, summarize)
