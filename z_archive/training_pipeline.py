"""LIPAS training pipeline — public outline only.

Private pipeline: ingest NASA/NOAA/OMNI (+ lunar records) → gap-fill →
scale → chronological LSTM train → hazard blend fit → locked export.
"""
from __future__ import annotations

from typing import Any

PIPELINE_STAGES = (
    "fetch_public_drivers",
    "ingest_lunar_records",
    "gap_fill_and_align",
    "build_sequences",
    "train_lstm",
    "fit_hybrid_blend",
    "calibrate_and_lock",
)


def fetch_and_ingest(*args: Any, **kwargs: Any) -> dict[str, str]:
    raise NotImplementedError("Ingest pipeline is not in the public mirror.")


def train(*args: Any, **kwargs: Any) -> dict[str, Any]:
    raise NotImplementedError("Training entrypoint is not in the public mirror.")


def export_locked(*args: Any, **kwargs: Any) -> str:
    raise NotImplementedError("Locked export is not in the public mirror.")


if __name__ == "__main__":
    print("LIPAS public mirror — training pipeline withheld.")
    print("Stages:", ", ".join(PIPELINE_STAGES))
