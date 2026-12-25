import torch
from torch import nn


class Block(nn.Module):
    """One transformer layer. Input and output: (batch, tokens, width)."""

    def __init__(self, width: int, heads: int):
        super().__init__()
        self.norm1 = nn.RMSNorm(width)
        self.attention = nn.MultiheadAttention(width, heads, batch_first=True)
        self.norm2 = nn.RMSNorm(width)
        self.feed_forward = nn.Sequential(
            nn.Linear(width, 4 * width),
            nn.GELU(),
            nn.Linear(4 * width, width),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        tokens = x.shape[1]
        # True hides a position: a token may not look at later ones.
        future = torch.ones(tokens, tokens, dtype=torch.bool, device=x.device).triu(1)
        y = self.norm1(x)
        y, _ = self.attention(y, y, y, attn_mask=future, need_weights=False)
        x = x + y
        return x + self.feed_forward(self.norm2(x))
