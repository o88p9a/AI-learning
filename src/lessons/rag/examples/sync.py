import hashlib


def fingerprint(text, model):
    """Including the model means a model change re-embeds everything."""
    return hashlib.sha256(f"{model}\n{text}".encode()).hexdigest()


def plan_sync(current, indexed):
    """Both map a chunk id to its fingerprint."""
    embed = [i for i, h in current.items() if indexed.get(i) != h]
    remove = [i for i in indexed if i not in current]
    return embed, remove
