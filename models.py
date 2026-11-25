"""LIPAS ML models — public architecture stub.

Production LIPAS uses a temporal LSTM (and related heads) over multi-hazard
drivers, then a hazard-specific hybrid blend with physics. Exact widths,
losses, bounds layers, and ensemble recipes are private.
"""
from __future__ import annotations

from typing import Any

INPUT_FEATURES = (
    "kp_proxy",
    "proton_flux_proxy",
    "xray_proxy",
    "imf_proxy",
    "density_proxy",
    "site_context",
)
OUTPUT_HAZARDS = (
    "solar_activity",
    "radiation_mSv",
    "temperature_C",
    "moonquakes_per_day",
    "meteor_flux_1e15",
    "dust_g_cm3",
)


def build_lstm_forecaster(**kwargs: Any) -> Any:
    """Build the temporal forecaster graph (TensorFlow / Keras) — private."""
    raise NotImplementedError("Model graph construction is not in the public mirror.")


def train_ensemble(*args: Any, **kwargs: Any) -> list[str]:
    """Train / checkpoint an ensemble — private."""
    raise NotImplementedError("Training code is not in the public mirror.")


def load_ensemble(*args: Any, **kwargs: Any) -> list[Any]:
    """Load locked weights — weights are not published."""
    raise NotImplementedError("Model weights are not in the public mirror.")
