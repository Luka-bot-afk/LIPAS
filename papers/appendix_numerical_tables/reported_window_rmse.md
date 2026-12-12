# Reported window RMSE + mission-sim posture (rigorous pack)

Locked train-2 LSTM unchanged. Serve package:

- Blend **`[0.45, 0.0, 0.0, 0.15, 0.0, 0.20]`**
- Solar driver-consistency gate; storm soft ML floor on near-ties
- Radiation ML weight **0** + GCR prior (scale 1.15, +0.015 mSv)
- Temperature + micrometeorites hard physics-led
- Eval CSV: **no May-2024 solar clip**; historical solar targets preserved
- Leakage audit: both windows are chronological **TEST** (train ends ≈2009)

## Article pivot

Sell **hazard-specific hybrid skill** against author-replicated public baselines.  
Quiet A: modest multi-hazard gains. Storm B: solar ML because physics is weak; radiation mixed vs replica.  
Mission: NASA combined first for abort timing.

## Quiet Window A — 17 Jun – 14 Jul 2026 (84 site-days, chronological TEST)

| Hazard | Hybrid | Replica | Notes |
|---|---:|---:|---|
| Solar activity | 25.535 | 25.727 | BEAT |
| Radiation (mSv) | 1.246 | 1.252 | BEAT (GCR prior) |
| Temperature (°C) | 43.481 | 43.481 | TIE (physics) |
| Moonquakes / day | 0.899 | 1.044 | BEAT (ML 0.15) |
| Micrometeorites | 0.0 | 0.332 | construction, not ML |
| Dust (g cm⁻³) | 0.034 | 0.042 | BEAT |

## Storm Window B — 1–28 May 2024 (84 site-days, chronological TEST)

| Hazard | Hybrid | Replica | Notes |
|---|---:|---:|---|
| Solar activity | 29.882 | 29.896 | BEAT (storm ML ~39% days) |
| Radiation (mSv) | 0.117 | 0.116 | trails replica; **beats physics 0.138** |
| Temperature (°C) | 41.086 | 41.086 | TIE |
| Moonquakes / day | 0.879 | 1.023 | BEAT |
| Micrometeorites | 0.0 | 0.377 | construction |
| Dust (g cm⁻³) | 0.162 | 0.170 | BEAT |

## Mission simulation

| System | First caution | First no-go |
|---|---|---|
| LIPAS hybrid | T+60 | T+85 |
| NASA GOES-only | T+80 | T+105 |
| NASA combined | **T+55** | **T+70** |

## Holdout

ML test RMSE ≈ **4.96** versus persistence ≈ **13.66**.
