"""LIPAS lunar physics — public architecture stub.

Shows the hazard surface the private solver implements. Numerical kernels,
Diviner blending, and storm coupling are not published here.
"""
from __future__ import annotations

from typing import Any

HAZARDS = (
    "temperature_C",
    "radiation_mSv",
    "dust_g_cm3",
    "meteor_flux_1e15",
    "solar_activity",
    "moonquakes_per_day",
)


def physics_temperature(lat: float, lon: float, local_time: float, **kwargs: Any) -> float:
    """Dayside radiative balance + nightside cooling (implementation private)."""
    raise NotImplementedError("LIPAS lunar temperature physics is not in the public mirror.")


def physics_radiation(drivers: dict[str, Any], **kwargs: Any) -> float:
    """Map solar-wind / GOES-style drivers to a lunar dose proxy (private)."""
    raise NotImplementedError("LIPAS radiation physics is not in the public mirror.")


def physics_pack(lat: float, lon: float, local_time: float, drivers: dict[str, Any] | None = None) -> dict[str, float]:
    """Return the six-hazard physics vector used before ML blend (private)."""
    raise NotImplementedError("LIPAS physics pack is not in the public mirror.")


def go_nogo_thresholds() -> dict[str, Any]:
    """Mission go / caution / no-go bands — values withheld."""
    return {
        "note": "Operational thresholds are part of the private decision layer.",
        "hazards": list(HAZARDS),
    }
