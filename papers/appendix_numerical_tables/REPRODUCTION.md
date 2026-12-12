# Reproduce each study (draft 27 + hill-climbed serve)

Prefer the root guide: [`../../REPLICATION.md`](../../REPLICATION.md) and `python3 scripts/verify_paper_metrics.py`.

Locked TensorFlow weights: `locked_saved_model/` (train-2). Serve blend: `[0.45, 0.0, 0, 0, 0, 0]` with a transparent storm-aware solar gate (full ML override only in storm/SEP when ML is clearly closer to the live driver).

## Quiet Window A

2026-06-17 … 2026-07-14. Modest locked-blend ML; hybrid beats author-replicated NASA baselines on solar + radiation.

## Storm Window B

2024-05-01 … 2024-05-28. ML kept eligible (physics weakest); hybrid beats replicas on solar + radiation with ML moving solar on a substantial fraction of days.

## Mission sim

NASA combined caution/no-go first (≈ T+55 / T+70); LIPAS later (≈ T+60 / T+85) and still ahead of GOES-only.

## Holdout

Locked train-2 chronological test RMSE ≈ 4.9685 vs persistence ≈ 13.6629 (`scripts/verify_paper_metrics.py`).
