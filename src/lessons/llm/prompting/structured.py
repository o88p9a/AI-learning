import json
from typing import Callable, Literal

from pydantic import BaseModel, ValidationError


class Ticket(BaseModel):
    category: Literal["billing", "bug", "other"]
    urgent: bool


def classify(message: str, ask: Callable[[str], str], attempts: int = 2) -> Ticket:
    # Encoded, so the message cannot close the tag and pose as instructions.
    encoded = json.dumps(message).replace("<", "\\u003c")
    task = (
        "Classify the customer message.\n"
        'Reply with JSON only: {"category": "billing" | "bug" | "other", "urgent": boolean}\n'
        f"<message>{encoded}</message>"
    )
    prompt = task
    for attempt in range(1, attempts + 1):
        try:
            return Ticket.model_validate_json(ask(prompt))
        except ValidationError as error:
            if attempt == attempts:
                raise
            # Telling the model what was wrong works better than asking the same thing again.
            prompt = f"{task}\n\nYour last reply was invalid: {error}"
    raise ValueError("attempts must be at least 1")
