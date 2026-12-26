from anthropic import Anthropic


def ask(question, passages):
    """The Claude API returns citations as data instead of text."""
    sources = [
        {
            "type": "search_result",
            "source": f"kb://{p['id']}",
            "title": p["title"],
            "content": [{"type": "text", "text": p["text"]}],
            "citations": {"enabled": True},
        }
        for p in passages
    ]
    reply = Anthropic().messages.create(
        model="claude-opus-5-6",
        max_tokens=1024,
        messages=[
            {"role": "user", "content": [*sources, {"type": "text", "text": question}]}
        ],
    )
    for block in reply.content:
        if block.type == "text":
            print(block.text, [c.source for c in block.citations or []])
