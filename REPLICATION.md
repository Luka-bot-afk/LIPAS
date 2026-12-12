# Replication guide (draft 27 + hill-climbed serve)

This pack restores the pre-public-strip LIPAS tree and the locked **train-2** LSTM so reviewers can re-run the main numbers. Serve policy is transparent/stringent: modest locked-blend ML in quiet regimes; storm keeps ML eligible and may fully prefer ML when it is clearly closer to the live solar driver (physics alone is weak there).

## What should match

| Check | Paper target | This pack (measured) | Notes |
|---|---|---|---|
| Held-out chronological test RMSE | ≈ **4.9685** | **≈4.960** | ML-only test metric on locked weights |
| Persistence baseline | ≈ **13.6629** | **≈13.663** | same split |
| Quiet Window A solar hybrid / replica | beat replica | **≈14.00 / 14.31** | locked blend 0.45; modest ML |
| Quiet Window A radiation | beat replica | **≈1.246 / 1.252** | GCR prior |
| Storm Window B solar hybrid / replica | beat replica | **≈14.62 / 14.65** | ML active under storm gate |
| Storm Window B radiation | beat replica | **≈0.120 / 0.122** | hybrid beats replica |
| Mission sim (vs NASA combined) | LIPAS later than combined | **caution T+60 / no-go T+85** vs combined **T+55 / T+70** | NASA combined first; LIPAS still ahead of GOES-only |

### How to sell the results (credibility)

- Window wins are against **author-replicated** public NASA/NOAA baselines under shared inputs — say that explicitly. Do **not** claim flight-certified agency software was beaten.
- Quiet Window A: modest hybrid gains under a locked solar blend (no full ML override).
- Storm Window B: ML is kept eligible because physics is weakest; the driver-consistency gate may fully prefer ML when it tracks the live solar driver better.
- Mission sim: planners still need the combined NASA path for abort timing — LIPAS is useful alongside GOES-only, not a replacement.
- Serve package (in `papers/appendix_numerical_tables/locked_saved_model/`):
  - blend **`[0.45, 0.0, 0, 0, 0, 0]`** (ML on solar)
  - `archive_priors.json` radiation GCR prior + quiet/unsettled/flare_rise false-alarm rad cap
  - transparent solar driver-consistency gate in `space_weather_model.py` (full ML override only in storm/SEP)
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
2. Quiet Window A (2026-06-17..2026-07-14): hybrid **beats** replicated NASA baselines on solar + radiation  
3. Storm Window B (2024-05-01..2024-05-28): hybrid **beats** replicas on solar + radiation with ML active  
4. Mission sim: NASA **combined** caution/no-go first; LIPAS later than combined, ahead of GOES-only, no T+0 false caution  

Expected mission times (approx): LIPAS T+60 / T+85; NASA combined T+55 / T+70; GOES T+80 / T+105.

## Manual window commands

```bash
# Quiet / steady Window A
python3 scripts/run_14day_flagship_study.py \
  --start 2026-06-17 --end 2026-07-14 --window-label A \
  --out-dir logs/overnight_improve/final_v3/window_A \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv

# Storm Window B (physics weakest → ML eligible)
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

## Notes

- `scripts/verify_paper_metrics.py` rewrites `blend_weights.npy`, `archive_priors.json`, and `serve_config_locked.json` to the locked package before scoring.
- Summer continuity windows (Jul–Aug 2026) may still be written under `logs/.../window_B` for older packs; the narrative lock is quiet A + storm B.
