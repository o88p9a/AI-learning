import torch
import torch.nn.functional as F


def train(model: torch.nn.Module, batches, steps: int, max_rate: float = 3e-4) -> None:
    """`batches` yields token numbers of shape (batch, length + 1)."""
    optimizer = torch.optim.AdamW(model.parameters(), lr=max_rate, weight_decay=0.1)
    # Start gently, then slow down towards the end.
    schedule = torch.optim.lr_scheduler.OneCycleLR(
        optimizer, max_lr=max_rate, total_steps=steps, pct_start=0.05
    )
    for step, tokens in zip(range(steps), batches):
        inputs, targets = tokens[:, :-1], tokens[:, 1:]  # The target is the next token.
        logits = model(inputs)
        loss = F.cross_entropy(logits.flatten(0, 1), targets.flatten())

        optimizer.zero_grad(set_to_none=True)
        loss.backward()  # How would each weight have to change to lower the loss?
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        schedule.step()
        if step % 100 == 0:
            print(f"step {step}: loss {loss.item():.3f}")
