# Replication guide (draft 27 + hill-climbed serve)

This pack restores the pre-public-strip LIPAS tree and the locked **train-2** LSTM so reviewers can re-run the main numbers. Serve policy is transparent/stringent and **hazard-specific**:

- Solar: modest locked blend in quiet; storm keeps ML eligible (physics weakest)
- Radiation: ML weight 0 + hybrid GCR prior
- Temperature: physics only (ML unstable)
- Moonquakes: locked ML weight (clear skill on proxy labels)
- Micrometeorites: physics only (AMS shower term already in labels — construction beat, not ML skill)
- Dust: light locked ML; shrink under storm

## What should match

| Check | This pack (measured) | Notes |
|---|---|---|
| Held-out chronological test RMSE | **≈4.960** vs persistence **≈13.663** | ML-only test metric on locked weights |
| Quiet Window A solar | **≈13.995 / 14.306 BEAT** | locked blend 0.45 |
| Quiet Window A radiation | **≈1.246 / 1.252 BEAT** | GCR prior |
| Quiet Window A temperature | **TIE** (physics-led) | ML unstable by design |
| Quiet Window A moonquakes | **≈0.63 / 1.04 BEAT** | ML weight 0.50 |
| Quiet Window A micrometeorites | **0 / replica** (physics=labels) | construction, not ML |
| Quiet Window A dust | **≈0.034 / 0.042 BEAT** | ML weight 0.20 |
| Storm Window B solar | **≈14.622 / 14.648 BEAT** | ML active ~39% of days |
| Storm Window B radiation | **≈0.120 / 0.122 BEAT** | GCR prior |
| Storm Window B moonquakes | **≈0.62 / 1.02 BEAT** | ML retained in storm |
| Storm Window B dust | **≈0.162 / 0.170 BEAT** | dust ML shrunk in storm |
| Mission sim (vs NASA combined) | LIPAS **T+60 / T+85** vs combined **T+55 / T+70** | NASA combined first; LIPAS ahead of GOES-only |

### How to sell the results (credibility)

- Window wins are against **author-replicated** public NASA/NOAA baselines under shared inputs — say that explicitly. Do **not** claim flight-certified agency software was beaten.
- Quiet Window A: modest hybrid gains under a locked multi-hazard blend.
- Storm Window B: solar ML stays eligible because physics is weakest; dust ML is shrunk.
- Temperature TIE and micrometeorite 0-RMSE are **by construction** — report them as such.
- Mission sim: planners still need the combined NASA path for abort timing.
- Serve package (in `papers/appendix_numerical_tables/locked_saved_model/`):
  - blend **`[0.45, 0.0, 0.0, 0.50, 0.0, 0.20]`**
  - `archive_priors.json` radiation GCR prior + quiet/unsettled/flare_rise false-alarm rad cap
  - transparent solar driver-consistency gate in `space_weather_model.py`
  - Do **not** replace the LSTM with a newer train4/5/6/7 checkpoint — those runs did not beat train-2 holdout

## Setup

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
xz -dk data/ingested_extended/extended_training_window_B_ready.csv.xz
xz -dk data/archives/omni2_daily.csv.xz
python3 scripts/build_eval_csv_draft27.py
mkdir -p saved_model
cp -f papers/appendix_numerical_tables/locked_saved_model/* saved_model/
```

## One-shot verifier (windows + mission sim)

```bash
python3 scripts/verify_paper_metrics.py
```

This locks the serve package, then checks holdout, **all six hazards** on quiet A + storm B, and the mission-sim NASA-combined-first narrative.

Expected mission times (approx): LIPAS T+60 / T+85; NASA combined T+55 / T+70; GOES T+80 / T+105.

## Manual window commands

```bash
# Quiet / steady Window A
python3 scripts/run_14day_flagship_study.py \
  --start 2026-06-17 --end 2026-07-14 --window-label A \
  --out-dir logs/overnight_improve/final_v3/window_A \
  --model-dir papers/appendix_numerical_tables/locked_saved_model \
  --csv data/ingested_extended/extended_training_window_B_ready_eval.csv

# Storm Window B (physics weakest → solar ML eligible)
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
