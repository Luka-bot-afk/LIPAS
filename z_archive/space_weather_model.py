"""LIPAS hybrid space-weather model — public architecture stub.

Idea (high level): for each hazard, combine a physics prior with an ML
forecast using a hazard-specific blend / gating policy, then serve site-level
products to the dashboard and mission planner.

The operational blend math, storm-aware gating, and serve policy are private.
"""
from __future__ import annotations

from typing import Any

from lunar_physics import HAZARDS


def hybrid_forecast(site: dict[str, Any], drivers: dict[str, Any], **kwargs: Any) -> dict[str, Any]:
    """Return hybrid hazard vector + diagnostics for one site/time (private)."""
    raise NotImplementedError("Hybrid forecast engine is not in the public mirror.")


def blend_ml_physics(ml: dict[str, float], physics: dict[str, float], **kwargs: Any) -> dict[str, float]:
    """Hazard-wise ML↔physics blend (private weights / gates)."""
    raise NotImplementedError("Blend policy implementation is not in the public mirror.")


def describe_architecture() -> dict[str, Any]:
    return {
        "hazards": list(HAZARDS),
        "path": ["public drivers", "physics prior", "LSTM forecast", "hybrid blend", "mission sheet"],
        "public": False,
    }
