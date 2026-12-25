TYPES = {"string": str, "number": (int, float)}


async def run_tool(tools, call):
    """Every path returns text the model can act on. Nothing raises."""

    def fail(text):
        return {"text": text, "is_error": True}

    tool = next((t for t in tools if t["name"] == call["name"]), None)
    if tool is None:
        names = ", ".join(t["name"] for t in tools)
        return fail(f'No tool named "{call["name"]}". Available: {names}.')

    values = call["input"]
    for name, field in tool["input"].items():
        if name not in values:
            return fail(f'Missing "{name}": {field["description"]}')
        if not isinstance(values[name], TYPES[field["type"]]):
            return fail(f'"{name}" must be a {field["type"]}.')
        if "enum" in field and values[name] not in field["enum"]:
            return fail(f'"{name}" must be one of: {", ".join(field["enum"])}.')

    try:
        return {"text": await tool["run"](values), "is_error": False}
    except Exception as error:
        return fail(f'{tool["name"]} failed: {error}')
