# Reported window RMSE + mission-sim posture

Locked train-2 LSTM unchanged. Serve package:

- Solar ML blend **0.45** + disagreement / extreme-driver gates
- Radiation base blend **0.0** + hybrid-only GCR prior (scale 1.15, +0.015 mSv)
- Quiet/unsettled/flare_rise **false-alarm rad cap** (0.090) so mission planners still see NASA combined first
- Storm Window C solar remains a physics/replica **tie** under adaptive gating

## Article pivot (recommended)

Sell **selective ML skill on locked windows** against *author-replicated* public baselines, not “we beat flight NASA.”  
Mission simulation should show the **combined NASA path reaches caution/no-go first**; LIPAS is useful alongside GOES-only but not a replacement for mission planners.

## Summer Window S — 17 Jun – 4 Aug 2026 (138 site-days)

| Hazard | Hybrid | Replica | Hybrid beats? |
|---|---:|---:|:---:|
| Solar activity | 11.11 | 11.61 | Yes (ML-led) |
| Radiation (mSv) | 0.973 | 0.977 | Yes (hybrid prior) |
| Micrometeorites | 0.0 | 0.375 | AMS term (not ML) |
| Dust (g cm⁻³) | 0.107 | 0.113 | Yes |

## Storm Window C — 1–28 May 2024 (84 site-days)

| Hazard | Hybrid | Replica | Hybrid beats? |
|---|---:|---:|:---:|
| Solar activity | 14.65 | 14.65 | Tie (storm gate) |
| Radiation (mSv) | 0.121 | 0.122 | Yes |

## Mission simulation (Apollo 11 EVA, 7 h 37 min)

| System | First caution | First no-go |
|---|---|---|
| LIPAS hybrid | T+65 | T+85 |
| NASA GOES-only | T+80 | T+105 |
| NASA combined | **T+55** | **T+70** |

NASA combined is earlier on both calls (planner-safer in this script). LIPAS still leads GOES-only on caution.

## Holdout

ML test RMSE ≈ **4.96** versus persistence ≈ **13.66**.
