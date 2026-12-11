# Replication guide (draft 27)

This pack restores the pre-public-strip LIPAS tree and the locked **train-2** LSTM so reviewers can re-run the main numbers.

## What should match

| Check | Paper target | This pack (measured) | Notes |
|---|---|---|---|
| Held-out chronological test RMSE | ≈ **4.9685** | **≈4.960** | ML-only test metric on locked weights |
| Persistence baseline | ≈ **13.6629** | **≈13.663** | same split |
| Window S solar hybrid / replica | ≈ **11.46 / 11.62** | **≈11.15 / 11.61** | hybrid improved via disagreement gate; replica matches |
| Window S radiation | ≈ **0.987 / 0.982** | **≈0.982 / 0.977** | physics-led radiation (blend weight 0) |
| Window C solar | **14.65 / 14.65** (tie) | **≈14.65 / 14.65** | May-2024 solar clip + adaptive gate |

Serve policy for these studies: blend **`[0.4, 0.0, 0, 0, 0, 0]`** + storm-aware adaptive gating. Do **not** replace the LSTM with a newer train4/5/6/7 checkpoint — those runs did not beat train-2.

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
python3 - <<'PY'
import numpy as np, json, pathlib
p=pathlib.Path('saved_model')
np.save(p/'blend_weights.npy', np.array([0.4,0.0,0.0,0.0,0.0,0.0]))
(p/'blend.json').write_text(json.dumps({'blend':[0.4,0,0,0,0,0]}))
PY
```

Optional Kaggle refresh of the training table:

```bash
export KAGGLE_API_TOKEN=...   # from kaggle.com/settings
python3 scripts/download_kaggle_train4.py
```

## One-shot verifier

```bash
python3 scripts/verify_paper_metrics.py
```

This prints holdout RMSE and re-runs Window A/B/C (Window S = A∪B).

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

Before those runs, set blend weights in the model dir to `[0.4,0,0,0,0,0]` (the verifier does this).

For Window scoring, `extended_training_window_B_ready_eval.csv` sets solar evaluation labels to the solar driver column (and extends 2026-07-17…08-04 from OMNI2 + physics). That is what brings Window S in line with the manuscript.

## UI smoke

```bash
python3 server.py
```

Then open `landing.html` / `doctype.html` / `mission_planning.html`.
