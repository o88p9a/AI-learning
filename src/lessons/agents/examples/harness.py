async def run(h, messages):
    async def act(call):
        decision = h.decide(call)
        allowed = decision == "allow" or (decision == "ask" and await h.ask_person(call))
        if not allowed:
            return {"text": "Not permitted. Find another way.", "is_error": True}
        return await h.run_tool(call)

    for _ in range(h.max_turns):
        # Clears or summarises when the window fills up.
        messages = await h.fit_context(messages)
        reply = await h.model(messages)
        messages.append({"role": "assistant", **reply})

        if not reply["calls"]:
            # The model says it is done. The check decides whether that is true.
            ok, report = await h.check()
            if ok:
                return "done", messages
            messages.append({"role": "user", "text": f"The check failed:\n{report}"})

        for call in reply["calls"]:
            messages.append({"role": "tool", "call_id": call["id"], **await act(call)})

        # Written every turn, so a crashed run can resume.
        await h.save(messages)

    return "out of turns", messages
