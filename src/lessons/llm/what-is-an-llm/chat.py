from typing import Callable

Message = dict[str, str]
# Your provider's SDK goes behind this. It gets the whole conversation every time.
Model = Callable[[list[Message]], str]


class Chat:
    def __init__(self, model: Model, instructions: str):
        self.model = model
        self.messages: list[Message] = [{"role": "system", "content": instructions}]

    def send(self, content: str) -> str:
        # The model keeps nothing between calls, so the history travels with each one.
        messages = [*self.messages, {"role": "user", "content": content}]
        reply = self.model(messages)
        # Saved only after success, so a failed call can be retried.
        self.messages = [*messages, {"role": "assistant", "content": reply}]
        return reply
