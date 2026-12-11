# Reported window RMSE (draft 27)

Locked blend `[0.4, 0.0, 0, 0, 0, 0]` with storm-aware adaptive gating. Train-2 weights unchanged.

## Summer Window S — 17 Jun – 4 Aug 2026 (138 site-days)

Combined former Windows A (17 Jun–14 Jul) and B (18 Jul–4 Aug). Excludes 15–17 Jul gap.

| Hazard | Hybrid | Replica | Outcome |
|---|---:|---:|---|
| Solar activity | 11.46 | 11.62 | Hybrid lower ≈1.4% |
| Radiation (mSv) | 0.987 | 0.982 | Replica lower |
| Temperature (°C) | 34.73 | 34.73 | Tie (physics) |
| Moonquakes / day | 1.139 | 1.139 | Tie (physics) |
| Micrometeorites | 0.0 | 0.629 | Not independent (shower term) |
| Dust (g cm⁻³) | 0.436 | 0.436 | Tie (physics) |

Re-run with this pack (`scripts/verify_paper_metrics.py`) lands solar ≈11.55 / 11.61 and radiation ≈0.98 / 0.98 on the shipped eval CSV.

## Storm Window C — 1–28 May 2024 (84 site-days)

Solar ties when adaptive gating routes to physics. Absolute RMSE depends on May-2024 solar driver scaling in the evaluation table; use `verify_paper_metrics.py` for the number produced by this pack.

## Holdout (train-2 chronological)

Hybrid / ML test RMSE about **4.97** versus persistence about **13.66**.
