import re
import unicodedata
from dataclasses import dataclass


@dataclass
class Claim:
    statement: str
    quote: str  # Copied word for word from the source, as the prompt asked.
    source_id: str


def plain(text: str) -> str:
    text = unicodedata.normalize("NFKC", text)
    text = re.sub("[“”„]", '"', text)
    text = re.sub("[‘’]", "'", text)
    return re.sub(r"\s+", " ", text).strip().lower()


def verify_quotes(claims: list[Claim], sources: dict[str, str]) -> tuple[list[Claim], list[Claim]]:
    """Splits claims by whether their quote really is in the source.

    This catches invented quotes. It does not prove that the quote supports
    the statement, so test that separately.
    """
    supported, rejected = [], []
    for claim in claims:
        source, quote = sources.get(claim.source_id, ""), plain(claim.quote)
        # Very short quotes match by accident.
        found = len(quote) >= 12 and quote in plain(source)
        (supported if found else rejected).append(claim)
    return supported, rejected
