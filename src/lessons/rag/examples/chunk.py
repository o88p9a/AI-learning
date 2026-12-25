import re


def count(text):
    return len(text.split())


def chunk_recursive(text, size, separators=("\n\n", "\n", ". ", " ")):
    """Try the largest natural boundary first. Use a smaller one only for
    pieces that are still too long."""
    if count(text) <= size or not separators:
        return [text.strip()] if text.strip() else []

    separator, *smaller = separators
    chunks, current = [], ""
    # The lookbehind keeps each separator with the piece before it.
    for piece in re.split(f"(?<={re.escape(separator)})", text):
        if count(current + piece) <= size:
            current += piece
            continue
        if current.strip():
            chunks.append(current.strip())
        current = ""
        if count(piece) <= size:
            current = piece
        else:
            chunks.extend(chunk_recursive(piece, size, smaller))
    if current.strip():
        chunks.append(current.strip())
    return chunks
