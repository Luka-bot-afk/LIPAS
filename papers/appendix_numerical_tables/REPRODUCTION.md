# Reproduce each study (draft 27 + hill-climbed serve)

Prefer the root guide: [`../../REPLICATION.md`](../../REPLICATION.md) and `python3 scripts/verify_paper_metrics.py`.

Locked TensorFlow weights: `locked_saved_model/` (train-2). Serve blend: `[0.45, 0.0, 0.0, 0.50, 0.0, 0.20]` with hazard-specific gates (temp/meteor physics-led; storm solar ML eligible; dust ML shrunk in storm).

## Quiet Window A

2026-06-17 … 2026-07-14. Modest multi-hazard hybrid gains; temperature physics-tie; micrometeorite construction beat.

## Storm Window B

2024-05-01 … 2024-05-28. Solar ML kept eligible (physics weakest); moonquake ML retained; dust ML shrunk.

## Mission sim

NASA combined caution/no-go first (≈ T+55 / T+70); LIPAS later (≈ T+60 / T+85) and still ahead of GOES-only.

## Holdout

Locked train-2 chronological test RMSE ≈ 4.9685 vs persistence ≈ 13.6629 (`scripts/verify_paper_metrics.py`).
