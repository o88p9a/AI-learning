import asyncio


async def run_agent(task, model, run_tool, max_turns=20):
    messages = [{"role": "user", "text": task}]

    for _ in range(max_turns):
        # The model has no memory of earlier turns, so it gets all of them again.
        reply = await model(messages)
        messages.append({"role": "assistant", **reply})

        # No tool requested: the model considers the task finished.
        if not reply["calls"]:
            return "done", messages

        results = await asyncio.gather(*(run_tool(call) for call in reply["calls"]))
        for call, result in zip(reply["calls"], results):
            messages.append({"role": "tool", "call_id": call["id"], **result})

    return "out of turns", messages
