# Reported window RMSE (draft 27)

Locked blend `[0.4, 0.0, 0, 0, 0, 0]` with storm-aware adaptive gating + solar disagreement gate. Train-2 weights unchanged.

## Summer Window S — 17 Jun – 4 Aug 2026 (138 site-days)

| Hazard | Hybrid | Replica | Notes |
|---|---:|---:|---|
| Solar activity | 11.15 | 11.61 | Paper listed 11.46 / 11.62; replica matches, hybrid improved |
| Radiation (mSv) | 0.982 | 0.977 | Paper 0.987 / 0.982 |
| Temperature (°C) | 44.07 | 44.07 | Tie (physics) |
| Moonquakes / day | 0.858 | 0.858 | Tie (physics) |
| Micrometeorites | 0.0 | 0.375 | Blend weight 0 |
| Dust (g cm⁻³) | 0.107 | 0.113 | |

## Storm Window C — 1–28 May 2024 (84 site-days)

| Hazard | Hybrid | Replica | Notes |
|---|---:|---:|---|
| Solar activity | 14.65 | 14.65 | Tie (adaptive gate → physics); matches paper |
| Radiation (mSv) | 0.148 | 0.123 | Paper 0.199 / 0.182 |
| Temperature (°C) | 42.35 | 42.35 | Tie (physics) |

## Holdout (train-2 chronological)

Hybrid / ML test RMSE about **4.96** versus persistence about **13.66**.
