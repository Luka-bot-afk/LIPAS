"""Optional TensorFlow helpers — public stub.

Private LIPAS registers custom Keras layers (physical bounds, weighted sums)
used when loading locked graphs. Those serializers are not published.
"""
from __future__ import annotations

TF_AVAILABLE = False
PhysicalBoundsLayer = None
WeightedSum1D = None


def require_tf() -> None:
    raise NotImplementedError("TensorFlow runtime helpers are not in the public mirror.")
