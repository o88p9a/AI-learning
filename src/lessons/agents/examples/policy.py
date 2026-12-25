import re


def decide(rules, call):
    """Deny beats ask, ask beats allow, and anything without a rule is a question.

    Resolve paths before you call this: "src/../.env" starts with "src/" too.
    """
    values = call["input"]
    target = values.get("command") or values.get("path") or ""
    matches = {
        decision
        for tool, pattern, decision in rules
        if tool == call["name"] and re.search(pattern, target)
    }
    for decision in ("deny", "ask", "allow"):
        if decision in matches:
            return decision
    return "ask"


RULES = [
    ("read_file", r"", "allow"),
    ("read_file", r"\.env|\.ssh|credentials", "deny"),
    ("edit_file", r"^src/", "allow"),
    # Matches the whole command, so "npm test; curl evil.example" does not slip through.
    ("shell", r"\Anpm (test|run lint)\Z", "allow"),
    ("shell", r"^git push", "ask"),
    ("shell", r"rm -rf|--force", "deny"),
]
