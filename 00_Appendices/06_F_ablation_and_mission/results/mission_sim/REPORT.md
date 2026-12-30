# Mission simulation: radiation-driven EVA abort

- **Site:** Apollo 11 (Mare Tranquillitatis)
- **Duration:** 457 min (length of Apollo 17 EVA-3)
- **Model:** train2 weights with the older locked_saved_model serve settings
- **Base day:** 2026-07-12
- **Step:** every 5 minutes

This is a constructed scenario. Radiation is the scripted abort driver because EVA abort decisions are often led by radiation. The scenario does not claim that LIPAS is best on every hazard.

| Time (min) | Event |
|---|---|
| T+0 | EVA start (quiet) |
| T+40 | Solar precursor starts rising |
| T+50 | IMF Bz turns southward |
| T+55 | Kp starts rising |
| T+70 | Proton proxy surge starts |
| T+120 | Storm peak |
| T+457 | Scheduled EVA end |

LIPAS and the physics path use the same alert rule. Caution applies when radiation is at least 0.095 mSv/h or solar activity is at least 14. No-go applies when radiation is above 0.145 mSv/h or solar activity is at least 22. The GOES path alerts from the proton proxy alone, with caution at 10 and no-go at 50. The combined path takes the more severe of the physics and GOES alerts.

| System | First caution | First no-go |
|---|---|---|
| LIPAS | T+60 min (1h 00m) | T+85 min (1h 25m) |
| GOES proton path | T+80 min (1h 20m) | T+105 min (1h 45m) |
| Combined path (physics radiation + GOES) | T+55 min (0h 55m) | T+70 min (1h 10m) |

Negative offsets mean earlier.

- LIPAS caution relative to the precursor at T+40: 20 min
- LIPAS caution relative to the proton surge at T+70: -10 min
- GOES path caution relative to the proton surge at T+70: 10 min
- Minutes by which the LIPAS no-go leads the GOES path no-go: 20

Data files: `eva_timeline.csv` and `events.json`.
