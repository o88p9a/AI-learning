import math

import torch
from torch import nn


class LoRALinear(nn.Module):
    """Wraps a trained linear layer and learns a small correction to it."""

    def __init__(self, base: nn.Linear, rank: int = 16, alpha: int = 32):
        super().__init__()
        self.base = base.requires_grad_(False)  # The original weights stay frozen.
        self.down = nn.Parameter(torch.empty(rank, base.in_features))
        # Starts at zero, so training begins from the original model.
        self.up = nn.Parameter(torch.zeros(base.out_features, rank))
        nn.init.kaiming_uniform_(self.down, a=math.sqrt(5))
        self.scale = alpha / rank

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.base(x) + (x @ self.down.T @ self.up.T) * self.scale
