# Reproduce each study (draft 27)

Prefer the root guide: [`../../REPLICATION.md`](../../REPLICATION.md) and `python3 scripts/verify_paper_metrics.py`.

Locked TensorFlow weights: `locked_saved_model/` (train-2). Serve blend for the manuscript windows: `[0.4, 0.0, 0, 0, 0, 0]` with storm-aware adaptive gating.

## Window S (Table 3)

Combine:

- A: 2026-06-17 … 2026-07-14
- B: 2026-07-18 … 2026-08-04

Expected solar ≈ 11.46 vs 11.62; radiation ≈ 0.987 vs 0.982.

## Window C (Table 4)

2024-05-01 … 2024-05-28. Solar ties when the adaptive gate routes to physics.

## Holdout

Locked train-2 chronological test RMSE ≈ 4.9685 vs persistence ≈ 13.6629 (`scripts/verify_paper_metrics.py`).
