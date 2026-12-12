# Replication guide (rigorous pack)

This pack restores the pre-public-strip LIPAS tree and the locked **train-2** LSTM. A cold checkout following **only** this file should reproduce the locked studies.

## Integrity (read first)

1. **Chronological holdout, not train leakage.** Train-2 splits per site 70/15/15 by time. TRAIN ends ≈2009-04-12; TEST is ≈2017-11-29→2026-07-16. Quiet Window A (2026-06-17…07-14) and Storm Window B (2024-05-01…05-28) are **TEST** days — the LSTM did not train on them. Confirm with `python3 scripts/audit_split_leakage.py`.
2. **No May-2024 solar clip.** Older drafts clipped May solar drivers to force a paper RMSE. That is removed.
3. **No driver-as-label rewrite** for historical rows. Solar targets stay from the training table (independent of the live driver). Post-train extension days (2026-07-17…08-04) still use proxy labels.
4. **Serve-policy selection bias.** Blend/gates were chosen while looking at these windows — disclose in the paper (see `PAPER_AUTHOR_REMINDERS.md`).

## Locked serve package

Blend **`[0.45, 0.0, 0.0, 0.15, 0.0, 0.20]`** (solar, rad, temp, moonquakes, meteor, dust):

| Channel | Policy |
|---|---|
| Solar | Quiet locked 0.45; storm ML eligible (physics weakest) |
| Radiation | ML weight 0 + GCR prior |
| Temperature | Physics only |
| Moonquakes | Light ML 0.15 |
| Micrometeorites | Physics only (AMS term in labels) |
| Dust | ML 0.20; shrink in storm |

## What should match

| Check | Measured | Notes |
|---|---|---|
| Holdout RMSE | **≈4.960** vs pers **≈13.663** | ML-only test metric |
| Leakage audit | **PASS** | windows in TEST, not TRAIN/VAL |
| Quiet A solar | **≈25.54 / 25.73 BEAT** | independent targets |
| Quiet A radiation | **≈1.246 / 1.252 BEAT** | GCR prior |
| Quiet A temperature | **TIE** | physics-led |
| Quiet A moonquakes | **≈0.90 / 1.04 BEAT** | light ML |
| Quiet A meteor | **0 vs replica** | construction, not ML |
| Quiet A dust | **≈0.034 / 0.042 BEAT** | |
| Storm B solar | **≈29.88 / 29.90 BEAT** | ML on ~39% of days |
| Storm B radiation | hybrid **beats physics**, narrowly trails replica | honest after unclip |
| Storm B moonquakes / dust | **BEAT** | |
| Mission | LIPAS **T+60 / T+85** vs NASA combined **T+55 / T+70** | NASA combined first |

## Setup (cold agent)

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
xz -dk data/ingested_extended/extended_training_window_B_ready.csv.xz
xz -dk data/archives/omni2_daily.csv.xz
# Always rebuild eval (do not trust a stale eval.xz)
python3 scripts/build_eval_csv_draft27.py
mkdir -p saved_model
cp -f papers/appendix_numerical_tables/locked_saved_model/* saved_model/
```

## One-shot verifier

```bash
python3 scripts/verify_paper_metrics.py
```

This locks the serve package and checks, in order:

1. Eval CSV integrity (no May clip; historical targets preserved)  
2. Leakage audit (windows not in TRAIN/VAL)  
3. Holdout ≈ 4.97 vs 13.66  
4. All six hazards on quiet A + storm B  
5. Mission sim NASA-combined-first  

Expected: print `PASS`.

## Manual commands

```bash
python3 scripts/audit_split_leakage.py

python3 scripts/run_14day_flagship_study.py \
  --start 2026-06-17 --end 2026-07-14 --window-label A \
  --out-dir logs/overnight_improve/final_v3/window_A \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv

python3 scripts/run_14day_flagship_study.py \
  --start 2024-05-01 --end 2024-05-28 --window-label B \
  --out-dir logs/overnight_improve/final_v3/window_B_storm \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv

python3 scripts/run_mission_sim_radiation_eva.py \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready.csv \
  --out-dir logs/overnight_improve/final_v3/mission_sim
```

## Why we are not chasing larger RMSE wins

Further solar/rad gains from stronger quiet ML override or May clipping improve tables but break honesty or the NASA-first mission narrative. Storm radiation trailing the replica by ~0.001 after unclip is preferred over reintroducing eval bias.
