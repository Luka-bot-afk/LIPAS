# Reproduce each study (rigorous pack)

Prefer [`../../REPLICATION.md`](../../REPLICATION.md) and `python3 scripts/verify_paper_metrics.py`.

Also read [`../../PAPER_AUTHOR_REMINDERS.md`](../../PAPER_AUTHOR_REMINDERS.md) before editing the manuscript.

Locked weights: `locked_saved_model/` (train-2). Blend: `[0.45, 0.0, 0.0, 0.15, 0.0, 0.20]`.

## Quiet Window A (chronological TEST)

2026-06-17 … 2026-07-14.

## Storm Window B (chronological TEST; not TRAIN)

2024-05-01 … 2024-05-28. LSTM train split ends ≈2009 — this storm is holdout, not training data.

## Mission sim

NASA combined first (≈ T+55 / T+70); LIPAS later (≈ T+60 / T+85).

## Holdout

≈ 4.9685 vs persistence ≈ 13.6629.
