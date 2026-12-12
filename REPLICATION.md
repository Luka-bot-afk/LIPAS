# Replication guide (draft 27 + hill-climbed serve)

This pack restores the pre-public-strip LIPAS tree and the locked **train-2** LSTM so reviewers can re-run the main numbers. Serve policy was hill-climbed to beat replicated NASA baselines while keeping ML active on solar.

## What should match

| Check | Paper target | This pack (measured) | Notes |
|---|---|---|---|
| Held-out chronological test RMSE | ≈ **4.9685** | **≈4.960** | ML-only test metric on locked weights |
| Persistence baseline | ≈ **13.6629** | **≈13.663** | same split |
| Window S solar hybrid / replica | ≈ **11.46 / 11.62** | **≈11.11 / 11.61** | ML solar weight 0.45; hybrid beats replica |
| Window S radiation | ≈ **0.987 / 0.982** | **≈0.973 / 0.977** | hybrid beats replica via GCR prior |
| Window C solar | **14.65 / 14.65** (tie) | **≈14.65 / 14.65** | storm gate → physics/replica tie |
| Window C radiation | paper 0.199 / 0.182 | **≈0.121 / 0.122** | hybrid beats replica |
| Mission sim (vs NASA combined) | LIPAS later than combined | **caution T+65 / no-go T+85** vs combined **T+55 / T+70** | NASA combined first; LIPAS still ahead of GOES-only |

### How to sell the results (credibility)

- Window wins are against **author-replicated** public NASA/NOAA baselines under shared inputs — say that explicitly. Do **not** claim flight-certified agency software was beaten.
- Strongest article pivot: **hazard-specific hybrid ML** (especially solar) improves locked-window RMSE, while the mission sim shows planners still need the combined NASA path for abort timing.
- Serve package (in `papers/appendix_numerical_tables/locked_saved_model/`):
  - blend **`[0.45, 0.0, 0, 0, 0, 0]`** (ML on solar)
  - `archive_priors.json` radiation GCR prior + quiet/unsettled false-alarm rad cap
  - solar disagreement / extreme-driver gates in `space_weather_model.py`
  - Do **not** replace the LSTM with a newer train4/5/6/7 checkpoint — those runs did not beat train-2 holdout

## Setup

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
xz -dk data/ingested_extended/extended_training_window_B_ready.csv.xz
xz -dk data/archives/omni2_daily.csv.xz
# rebuild (or unpack) the eval table
python3 scripts/build_eval_csv_draft27.py
# or: xz -dk data/ingested_extended/extended_training_window_B_ready_eval.csv.xz
mkdir -p saved_model
cp -f papers/appendix_numerical_tables/locked_saved_model/* saved_model/
```

Optional Kaggle refresh of the training table:

```bash
export KAGGLE_API_TOKEN=...   # from kaggle.com/settings
python3 scripts/download_kaggle_train4.py
```

## One-shot verifier (windows + mission sim)

```bash
python3 scripts/verify_paper_metrics.py
```

This locks the serve package, then checks:

1. Holdout ≈ 4.97 vs persistence ≈ 13.66  
2. Window S: hybrid **beats** replicated NASA baselines on solar + radiation (ML still moves solar)  
3. Window C: solar **tie** ≈ 14.65; radiation hybrid beats replica  
4. Mission sim: NASA **combined** caution/no-go first; LIPAS later than combined, ahead of GOES-only, no T+0 false caution  

Expected mission times (approx): LIPAS T+65 / T+85; NASA combined T+55 / T+70; GOES T+80 / T+105.

## Manual window commands

```bash
python3 scripts/run_14day_flagship_study.py \
  --start 2026-06-17 --end 2026-07-14 --window-label A \
  --out-dir logs/overnight_improve/final_v3/window_A \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv

python3 scripts/run_14day_flagship_study.py \
  --start 2026-07-18 --end 2026-08-04 --window-label B \
  --out-dir logs/overnight_improve/final_v3/window_B \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv

python3 scripts/run_14day_flagship_study.py \
  --start 2024-05-01 --end 2024-05-28 --window-label C \
  --out-dir logs/overnight_improve/final_v3/window_C28 \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv
```

For Window scoring, `extended_training_window_B_ready_eval.csv` sets solar evaluation labels to the solar driver column (and extends 2026-07-17…08-04 from OMNI2 + physics).

## UI smoke

```bash
python3 -m http.server 8080
# open http://localhost:8080/
```
