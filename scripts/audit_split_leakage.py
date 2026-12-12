#!/usr/bin/env python3
"""Assert study windows are outside the chronological TRAIN split.

Train-2 uses per-site chronological 70/15/15 splits on the locked training
table. For the usual span (1969→2026) that means:

- TRAIN ends ≈ 2009-04-12
- VAL ≈ 2009-04-13 → 2017-11-28
- TEST ≈ 2017-11-29 → 2026-07-16

May-2024 storm and Jun–Jul-2026 quiet windows must fall in TEST (or true
post-train extension), never TRAIN. This audit fails closed if any window day
lands in TRAIN/VAL.
"""
from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from data_ingestion import split_extended_dataset  # noqa: E402

CSV = ROOT / "data/ingested_extended/extended_training_window_B_ready.csv"

# Primary paper windows (inclusive).
WINDOWS = {
    "window_A_quiet": ("2026-06-17", "2026-07-14"),
    "window_B_storm": ("2024-05-01", "2024-05-28"),
}


def membership_for_window(df: pd.DataFrame, start: str, end: str) -> Counter:
    split = split_extended_dataset(df, val_frac=0.15, test_frac=0.15, chronological=True)
    train_dates = set(pd.to_datetime(split["dates_train"]).date)
    val_dates = set(pd.to_datetime(split["dates_val"]).date)
    test_dates = set(pd.to_datetime(split["dates_test"]).date)
    train_max = max(train_dates)
    counts: Counter = Counter()
    for day in pd.date_range(start, end, freq="D"):
        d = day.date()
        # Post-train relative to the training table max date.
        table_max = pd.to_datetime(df["date"]).max().date()
        if d > table_max:
            counts["POST_TRAIN"] += 1
        elif d in train_dates:
            counts["TRAIN"] += 1
        elif d in val_dates:
            counts["VAL"] += 1
        elif d in test_dates:
            counts["TEST"] += 1
        else:
            counts["UNKNOWN"] += 1
    counts["train_max"] = str(train_max)  # type: ignore[assignment]
    counts["table_max"] = str(table_max)  # type: ignore[assignment]
    return counts


def audit() -> dict:
    if not CSV.exists():
        raise SystemExit(f"missing {CSV}")
    df = pd.read_csv(CSV, parse_dates=["date"])
    out = {"csv": str(CSV), "windows": {}}
    ok = True
    for name, (start, end) in WINDOWS.items():
        c = membership_for_window(df, start, end)
        # Only day-bucket keys
        day_keys = {k: int(v) for k, v in c.items() if k in {"TRAIN", "VAL", "TEST", "POST_TRAIN", "UNKNOWN"}}
        bad = day_keys.get("TRAIN", 0) + day_keys.get("VAL", 0) + day_keys.get("UNKNOWN", 0)
        window_ok = bad == 0 and (
            day_keys.get("TEST", 0) + day_keys.get("POST_TRAIN", 0) > 0
        )
        out["windows"][name] = {
            "start": start,
            "end": end,
            "membership": day_keys,
            "train_max": c.get("train_max"),
            "table_max": c.get("table_max"),
            "ok_not_in_train_or_val": window_ok,
            "note": (
                "Chronological TEST holdout (LSTM did not train on these days). "
                "Serve-policy hill-climbing on the same windows is a separate "
                "selection-bias caveat for the paper."
            ),
        }
        ok = ok and window_ok
    out["ok"] = ok
    return out


def main() -> int:
    report = audit()
    out_path = ROOT / "logs/overnight_improve/final_v3/leakage_audit.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
    print("PASS" if report["ok"] else "FAIL_LEAKAGE")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
