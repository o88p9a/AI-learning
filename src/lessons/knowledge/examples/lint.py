import re

POINTER = re.compile(r"\b(as mentioned above|see above|see below|click here)\b", re.I)
VAGUE = re.compile(r"\b(soon|shortly|recently|currently|a few days)\b", re.I)
NO_SUBJECT = re.compile(r"^(it|this|that|these|they)\b", re.I)


def check_page(page: dict, today: str) -> list[tuple[str, str]]:
    """Checks a page before it is published, the way a linter checks code."""
    problems = []
    if not page.get("owner"):
        problems.append(("owner", "Nobody is responsible for this page."))
    if not page.get("audience"):
        problems.append(("audience", "It does not say who may read it."))
    review_by = page.get("review_by")
    if not review_by:
        problems.append(("review", "It has no review date."))
    elif review_by < today:
        problems.append(("review", f"The review was due on {review_by}."))

    body = page["body"]
    if match := POINTER.search(body):
        problems.append(("pointer", f"“{match[0]}” means nothing once the page is cut up."))
    if match := VAGUE.search(body):
        problems.append(("vague", f"“{match[0]}” needs a date or a number."))
    for paragraph in re.split(r"\n{2,}", body):
        if NO_SUBJECT.match(paragraph.strip()):
            problems.append(("subject", f"“{paragraph.strip()[:30]}…” does not name its subject."))
    return problems
