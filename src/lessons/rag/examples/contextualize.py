def contextualize(document, chunk, complete):
    """Ask a small, cheap model to say where a chunk comes from,
    then index both together."""
    # The document comes first and stays identical, so its tokens can be cached
    # and reused for every chunk of the same document.
    prompt = f"""<document>
{document}
</document>

Here is one chunk of that document:
<chunk>
{chunk}
</chunk>

Write one or two sentences that place this chunk in the document, to help
people find it by search. Answer with the sentences only."""
    return complete(prompt).strip() + "\n\n" + chunk
