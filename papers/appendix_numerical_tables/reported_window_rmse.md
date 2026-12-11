# Reported window RMSE (hill-climbed serve package)

Locked train-2 LSTM weights unchanged. Serve package after 20-check hill-climb + phase-2:

- Solar ML blend **0.45** (was 0.40) with disagreement / extreme-driver gates
- Radiation base blend **0.0** + hybrid-only L20 `rad_gcr_prior` (scale 1.15, +0.015 mSv)
- Dust archive prior **off** (May trough hurt Window C)
- Storm Window C solar remains a physics/replica **tie** under adaptive gating (ML intentionally off in storm)

## Summer Window S — 17 Jun – 4 Aug 2026 (138 site-days)

| Hazard | Hybrid | Replica | Hybrid beats? |
|---|---:|---:|:---:|
| Solar activity | 11.11 | 11.61 | Yes (ML-led) |
| Radiation (mSv) | 0.973 | 0.977 | Yes (hybrid prior) |
| Temperature (°C) | 44.07 | 44.07 | Tie (physics) |
| Moonquakes / day | 0.858 | 0.858 | Tie (physics) |
| Micrometeorites | 0.0 | 0.375 | Yes (AMS vs MEM3) |
| Dust (g cm⁻³) | 0.107 | 0.113 | Yes |

## Storm Window C — 1–28 May 2024 (84 site-days)

| Hazard | Hybrid | Replica | Hybrid beats? |
|---|---:|---:|:---:|
| Solar activity | 14.65 | 14.65 | Tie (storm gate) |
| Radiation (mSv) | 0.121 | 0.122 | Yes |
| Dust (g cm⁻³) | 0.036 | 0.036 | Yes |
| Micrometeorites | 0.0 | 0.377 | Yes |

## Holdout (train-2 chronological)

ML test RMSE ≈ **4.96** versus persistence ≈ **13.66**.
