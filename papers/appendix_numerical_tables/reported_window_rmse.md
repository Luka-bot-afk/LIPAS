# Reported window RMSE + mission-sim posture

Locked train-2 LSTM unchanged. Serve package:

- Blend **`[0.45, 0.0, 0.0, 0.50, 0.0, 0.20]`** (solar, rad, temp, moonquakes, meteor, dust)
- Solar disagreement / extreme-driver gates; storm soft ML floor on near-ties
- Radiation base blend **0.0** + hybrid-only GCR prior (scale 1.15, +0.015 mSv)
- Temperature + micrometeorites hard physics-led
- Quiet/unsettled/flare_rise **false-alarm rad cap** (0.090) so mission planners still see NASA combined first

## Article pivot (recommended)

Sell **hazard-specific hybrid skill** against *author-replicated* public baselines, not “we beat flight NASA.”  
Quiet window: modest multi-hazard gains. Storm window: solar ML because physics is weak.  
Mission simulation: **combined NASA path reaches caution/no-go first**; LIPAS is useful alongside GOES-only.

## Quiet Window A — 17 Jun – 14 Jul 2026 (84 site-days)

| Hazard | Hybrid | Replica | Notes |
|---|---:|---:|---|
| Solar activity | 13.995 | 14.306 | BEAT (locked solar ML) |
| Radiation (mSv) | 1.246 | 1.252 | BEAT (GCR prior) |
| Temperature (°C) | 43.480 | 43.480 | TIE (physics-led) |
| Moonquakes / day | 0.636 | 1.044 | BEAT (ML 0.50) |
| Micrometeorites | 0.0 | 0.332 | physics=labels (not ML) |
| Dust (g cm⁻³) | 0.034 | 0.042 | BEAT (ML 0.20) |

## Storm Window B — 1–28 May 2024 (84 site-days)

| Hazard | Hybrid | Replica | Notes |
|---|---:|---:|---|
| Solar activity | 14.622 | 14.648 | BEAT (storm ML eligible) |
| Radiation (mSv) | 0.120 | 0.122 | BEAT (GCR prior) |
| Temperature (°C) | 41.086 | 41.086 | TIE (physics-led) |
| Moonquakes / day | 0.620 | 1.023 | BEAT (ML retained) |
| Micrometeorites | 0.0 | 0.377 | physics=labels (not ML) |
| Dust (g cm⁻³) | 0.162 | 0.170 | BEAT (storm-shrunk ML) |

## Mission simulation (Apollo 11 EVA, 7 h 37 min)

| System | First caution | First no-go |
|---|---|---|
| LIPAS hybrid | T+60 | T+85 |
| NASA GOES-only | T+80 | T+105 |
| NASA combined | **T+55** | **T+70** |

NASA combined is earlier on both calls (planner-safer in this script). LIPAS still leads GOES-only on caution.

## Holdout

ML test RMSE ≈ **4.96** versus persistence ≈ **13.66**.
